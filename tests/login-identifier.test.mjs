import test from "node:test";
import assert from "node:assert/strict";
import { usernameToEmail } from "../src/login-identifier.js";
test("usernames normalize to a single internal identity", () => {
  assert.equal(
    usernameToEmail(" ABENCOADA "),
    "abencoada@login.abencoadaagricola.com.br",
  );
});
test("email addresses and injected identity fragments are rejected", () => {
  for (const value of [
    "mateus@example.com",
    "abencoada@other.example",
    "a/b",
    "ab cd",
    "x",
    "a".repeat(65),
  ])
    assert.throws(() => usernameToEmail(value), /username/);
});
