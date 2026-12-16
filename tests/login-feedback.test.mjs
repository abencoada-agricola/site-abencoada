import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(
  new URL("../src/login.js", import.meta.url),
  "utf8",
);
const handler = source.slice(
  source.indexOf('form.addEventListener("submit"'),
  source.indexOf("async function initialize"),
);
function deferred() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}
function setup() {
  const element = () => ({
    attrs: {},
    dataset: {},
    value: "",
    textContent: "",
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
    removeAttribute(name) {
      delete this.attrs[name];
    },
    focus() {},
  });
  let onSubmit;
  let requests = 0;
  const auth = deferred();
  const membership = deferred();
  const submit = element();
  submit.textContent = "Entrar";
  const fields = { disabled: false };
  const password = element();
  password.value = "local-test-value";
  const confirmation = element();
  const status = element();
  const navigation = [];
  const context = vm.createContext({
    mode: "login",
    pending: false,
    submit,
    fields,
    password,
    confirmation,
    status,
    username: { value: "test-user" },
    usernameToEmail: () => "test-user@example.invalid",
    backend: {
      auth: {
        signInWithPassword() {
          requests++;
          return auth.promise;
        },
      },
    },
    requireMember: () => membership.promise,
    endSession: async () => {},
    localPage: (name) => name,
    location: { replace: (url) => navigation.push(url) },
    form: {
      ...element(),
      addEventListener(name, callback) {
        onSubmit = callback;
      },
    },
    showStatus(target, message) {
      target.textContent = message;
    },
  });
  vm.runInContext(handler, context);
  return {
    submit,
    fields,
    password,
    status,
    navigation,
    auth,
    membership,
    send: () => onSubmit({ preventDefault() {} }),
    requests: () => requests,
  };
}

test("login feedback blocks duplicate requests and recovers after rejection", async () => {
  const scene = setup();
  const request = scene.send();
  assert.equal(scene.submit.textContent, "Entrando…");
  assert.equal(scene.submit.attrs["aria-busy"], "true");
  assert.equal(scene.fields.disabled, true);
  await scene.send();
  assert.equal(scene.requests(), 1);
  scene.auth.resolve({ error: { status: 400, message: "invalid" } });
  await request;
  assert.equal(scene.submit.textContent, "Entrar");
  assert.equal(scene.submit.attrs["aria-busy"], undefined);
  assert.equal(scene.fields.disabled, false);
  assert.equal(scene.password.value, "");
  assert.deepEqual(scene.navigation, []);
});

test("success appears only after membership is approved and stays blocked until navigation", async () => {
  const scene = setup();
  const request = scene.send();
  scene.auth.resolve({ error: null });
  await Promise.resolve();
  assert.equal(scene.submit.textContent, "Entrando…");
  assert.deepEqual(scene.navigation, []);
  scene.membership.resolve({});
  await request;
  assert.equal(scene.submit.textContent, "Acesso confirmado");
  assert.equal(scene.submit.dataset.state, "success");
  assert.equal(scene.fields.disabled, true);
  assert.equal(scene.password.value, "");
  assert.deepEqual(scene.navigation, ["arquivos.html"]);
});

test("authentication without membership never produces success feedback", async () => {
  const scene = setup();
  const request = scene.send();
  scene.auth.resolve({ error: null });
  scene.membership.resolve(Promise.reject(new Error("membership")));
  await request;
  assert.equal(scene.submit.textContent, "Entrar");
  assert.equal(scene.submit.dataset.state, undefined);
  assert.match(scene.status.textContent, /não foi liberado/);
  assert.deepEqual(scene.navigation, []);
});
