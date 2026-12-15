import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

// PostgreSQL executes the actual migration. Supabase-owned auth/storage tables
// are represented minimally here; hosted Auth/Storage must also be validated.
test("PostgreSQL enforces membership and per-file access", async (t) => {
  const db = new PGlite();
  const a = "00000000-0000-4000-8000-000000000001";
  const b = "00000000-0000-4000-8000-000000000002";
  const c = "00000000-0000-4000-8000-000000000003";
  const admin = "00000000-0000-4000-8000-000000000004";
  const f1 = "10000000-0000-4000-8000-000000000001";
  const f2 = "10000000-0000-4000-8000-000000000002";
  const f3 = "10000000-0000-4000-8000-000000000003";
  async function as(role, id, action) {
    await db.exec(`set role ${role}`);
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [
      id || "",
    ]);
    try {
      return await action();
    } finally {
      await db.exec("reset role");
    }
  }
  const rows = async (sql) => (await db.query(sql)).rows;
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema storage;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
      create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);
      alter table storage.objects enable row level security;
      grant usage on schema auth,storage,public to anon,authenticated,service_role;
      grant execute on function auth.uid() to anon,authenticated,service_role;
      grant all on storage.objects to authenticated;
      grant select on storage.objects to anon;
    `);
    await db.exec(
      await readFile(
        new URL(
          "../supabase/migrations/202612150001_private_files.sql",
          import.meta.url,
        ),
        "utf8",
      ),
    );
    await db.exec(`
      insert into auth.users values ('${a}'),('${b}'),('${c}'),('${admin}');
      insert into public.site_members(user_id,display_name,role,active) values ('${a}','Reader A','reader',true),('${b}','Reader B','reader',true),('${admin}','Administrator','admin',true);
      insert into public.site_files(id,title,original_name,storage_path,size_bytes,published) values
      ('${f1}','Document A','a.pdf','a/a.pdf',100,true),('${f2}','Document B','b.pdf','b/b.pdf',200,true),('${f3}','Draft','draft.pdf','draft.pdf',100,false);
      insert into public.site_file_grants(file_id,user_id) values ('${f1}','${a}'),('${f2}','${b}'),('${f3}','${a}');
      insert into storage.objects(bucket_id,name) values ('site-files','a/a.pdf'),('site-files','b/b.pdf'),('site-files','draft.pdf'),('site-files','orphan.pdf'),('another-bucket','a/a.pdf');
    `);
    await t.test("bucket is private", async () => {
      assert.equal(
        (
          await rows("select public from storage.buckets where id='site-files'")
        )[0].public,
        false,
      );
    });
    await t.test("anonymous cannot read metadata or membership", async () => {
      await as("anon", null, async () => {
        await assert.rejects(
          db.query("select * from public.site_files"),
          /permission denied/,
        );
        await assert.rejects(
          db.query("select * from public.site_members"),
          /permission denied/,
        );
      });
    });
    await t.test(
      "anonymous cannot list stored files or call permission helper",
      async () => {
        await as("anon", null, async () => {
          assert.equal((await rows("select * from storage.objects")).length, 0);
          await assert.rejects(
            db.query(`select public.site_can_read_file('${f1}')`),
            /permission denied/,
          );
        });
      },
    );
    await t.test("authenticated but uninvited user sees nothing", async () => {
      await as("authenticated", c, async () => {
        for (const table of [
          "public.site_files",
          "public.site_members",
          "public.site_file_grants",
          "storage.objects",
        ])
          assert.equal((await rows("select * from " + table)).length, 0);
      });
    });
    await t.test(
      "reader A sees own published file, not reader B or a draft",
      async () => {
        await as("authenticated", a, async () => {
          assert.deepEqual(
            (await rows("select id from public.site_files")).map((x) => x.id),
            [f1],
          );
          assert.deepEqual(
            (await rows("select name from storage.objects")).map((x) => x.name),
            ["a/a.pdf"],
          );
        });
      },
    );
    await t.test(
      "reader B cannot download A by guessing storage path",
      async () => {
        await as("authenticated", b, async () => {
          assert.equal(
            (await rows("select * from storage.objects where name='a/a.pdf'"))
              .length,
            0,
          );
          assert.deepEqual(
            (await rows("select id from public.site_files")).map((x) => x.id),
            [f2],
          );
        });
      },
    );
    await t.test("reader sees only own membership and grants", async () => {
      await as("authenticated", a, async () => {
        assert.deepEqual(
          (await rows("select user_id from public.site_members")).map(
            (x) => x.user_id,
          ),
          [a],
        );
        assert.ok(
          (await rows("select user_id from public.site_file_grants")).every(
            (x) => x.user_id === a,
          ),
        );
      });
    });
    await t.test(
      "user cannot promote own role or grant file access",
      async () => {
        await as("authenticated", a, async () => {
          await assert.rejects(
            db.query("update public.site_members set role='admin'"),
            /permission denied/,
          );
          await assert.rejects(
            db.query(
              `insert into public.site_file_grants values ('${f2}','${a}',now())`,
            ),
            /permission denied/,
          );
        });
      },
    );
    await t.test(
      "user cannot insert metadata or upload an object",
      async () => {
        await as("authenticated", a, async () => {
          await assert.rejects(
            db.query(
              "insert into public.site_files(title,original_name,storage_path,size_bytes) values ('x','x.pdf','x.pdf',1)",
            ),
            /permission denied/,
          );
          await assert.rejects(
            db.query(
              "insert into storage.objects(bucket_id,name) values ('site-files','bad.pdf')",
            ),
            /row-level security/,
          );
        });
      },
    );
    await t.test("user cannot update or delete stored objects", async () => {
      await as("authenticated", a, async () => {
        assert.equal(
          (
            await db.query(
              "update storage.objects set name='changed' returning *",
            )
          ).rows.length,
          0,
        );
        assert.equal(
          (await db.query("delete from storage.objects returning *")).rows
            .length,
          0,
        );
      });
    });
    await t.test(
      "admin can read all published files but cannot edit membership in web API",
      async () => {
        await as("authenticated", admin, async () => {
          assert.equal(
            (await rows("select * from public.site_files")).length,
            2,
          );
          assert.equal((await rows("select * from storage.objects")).length, 2);
          await assert.rejects(
            db.query("update public.site_members set active=true"),
            /permission denied/,
          );
        });
      },
    );
    await t.test(
      "revoked grant immediately removes object access with same user identity",
      async () => {
        await db.query(
          `delete from public.site_file_grants where file_id='${f1}' and user_id='${a}'`,
        );
        await as("authenticated", a, async () => {
          assert.equal(
            (await rows("select * from public.site_files")).length,
            0,
          );
          assert.equal((await rows("select * from storage.objects")).length, 0);
        });
      },
    );
    await t.test(
      "inactive member loses all file access without JWT expiry",
      async () => {
        await db.query(
          `update public.site_members set active=false where user_id='${b}'`,
        );
        await as("authenticated", b, async () => {
          assert.equal(
            (await rows("select * from public.site_files")).length,
            0,
          );
          assert.equal((await rows("select * from storage.objects")).length, 0);
          assert.equal(
            (await rows("select * from public.site_members")).length,
            0,
          );
        });
      },
    );
    await t.test(
      "metadata is unpublished unless explicitly released",
      async () => {
        const {
          rows: [row],
        } = await db.query(
          "insert into public.site_files(title,original_name,storage_path,size_bytes) values ('new','new.pdf','new.pdf',10) returning published",
        );
        assert.equal(row.published, false);
      },
    );
  } finally {
    await db.close();
  }
});
