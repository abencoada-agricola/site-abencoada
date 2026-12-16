import "./style.css";
import "./dark.css";
import "./interface.css";
import "./private.css";
import "./motion.css";
import {
  backend,
  authConfigured,
  localPage,
  showStatus,
  requireMember,
  endSession,
  takeAuthCallback,
  finishAuthCallback,
} from "./auth.js";
import { usernameToEmail } from "./login-identifier.js";

const callback = takeAuthCallback();
const form = document.querySelector("#auth-form");
const fields = document.querySelector("#auth-fields");
const username = document.querySelector("#username");
const password = document.querySelector("#password");
const confirmation = document.querySelector("#confirmation");
const status = document.querySelector("#auth-status");
const submit = document.querySelector("#auth-submit");
const back = document.querySelector("#back-to-login");
let mode = "login";
let pending = false;

function setMode(next) {
  mode = next;
  password.value = "";
  confirmation.value = "";
  const setup = next === "setup";
  const title = document.querySelector("#login-title");
  const description = document.querySelector("#login-description");
  title.textContent = setup ? "Defina sua senha" : "";
  title.hidden = !setup;
  description.textContent = setup
    ? "Escolha uma senha exclusiva para acessar seus arquivos."
    : "";
  description.hidden = !setup;
  username.closest(".form-field").hidden = setup;
  username.required = !setup;
  password.autocomplete = setup ? "new-password" : "current-password";
  confirmation.closest(".form-field").hidden = !setup;
  confirmation.required = setup;
  document.querySelector("#password-hint").hidden = !setup;
  password.type = "password";
  document
    .querySelector("#password-toggle")
    .setAttribute("aria-pressed", "false");
  document.querySelector("#password-toggle").textContent = "Mostrar";
  submit.textContent = setup ? "Salvar senha" : "Entrar";
  back.hidden = !setup;
}
back.addEventListener("click", async () => {
  if (pending) return;
  try {
    await endSession();
  } catch {
    showStatus(status, "Não foi possível encerrar o acesso. Tente novamente.");
    return;
  }
  setMode("login");
  showStatus(status, "");
  username.focus();
});
document
  .querySelector("#password-toggle")
  .addEventListener("click", (event) => {
    const reveal = password.type === "password";
    password.type = reveal ? "text" : "password";
    event.currentTarget.textContent = reveal ? "Ocultar" : "Mostrar";
    event.currentTarget.setAttribute("aria-pressed", String(reveal));
  });
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (pending || !backend) return;
  let identity;
  if (mode === "login") {
    try {
      identity = usernameToEmail(username.value);
    } catch {
      showStatus(status, "Informe um usuário válido.", "warning");
      username.focus();
      return;
    }
  }
  if (!password.value) {
    showStatus(status, "Informe sua senha.", "warning");
    password.focus();
    return;
  }
  if (mode === "setup") {
    if (password.value.length < 11) {
      showStatus(
        status,
        "Use pelo menos 11 caracteres na sua senha.",
        "warning",
      );
      password.focus();
      return;
    }
    if (password.value !== confirmation.value) {
      showStatus(status, "As senhas precisam ser iguais.", "warning");
      confirmation.focus();
      return;
    }
  }
  pending = true;
  fields.disabled = true;
  form.setAttribute("aria-busy", "true");
  submit.setAttribute("aria-busy", "true");
  submit.textContent = mode === "setup" ? "Salvando…" : "Entrando…";
  showStatus(status, "Aguarde…");
  const submittedMode = mode;
  let redirecting = false;
  try {
    if (mode === "setup") {
      await requireMember();
      const { error } = await backend.auth.updateUser({
        password: password.value,
      });
      if (error) throw error;
      await endSession();
      setMode("login");
      showStatus(
        status,
        "Senha salva. Entre com seu usuário e sua nova senha.",
        "success",
      );
    } else {
      const { error } = await backend.auth.signInWithPassword({
        email: identity,
        password: password.value,
      });
      if (error) throw error;
      await requireMember();
      redirecting = true;
      submit.removeAttribute("aria-busy");
      submit.dataset.state = "success";
      submit.textContent = "Acesso confirmado";
      location.replace(localPage("arquivos.html"));
    }
  } catch (error) {
    if (submittedMode === "login") await endSession().catch(() => {});
    const message =
      error.message === "membership"
        ? "Seu acesso ainda não foi liberado. Fale com a Abençoada."
        : error.status === 429
          ? "Muitas tentativas. Aguarde alguns minutos antes de tentar novamente."
          : submittedMode === "login"
            ? "Não foi possível entrar. Confira o usuário e a senha."
            : "Não foi possível salvar a senha. Use uma senha forte ou solicite um novo link.";
    showStatus(status, message, "warning");
  } finally {
    password.value = "";
    confirmation.value = "";
    if (!redirecting) {
      pending = false;
      fields.disabled = false;
      form.removeAttribute("aria-busy");
      submit.removeAttribute("aria-busy");
      delete submit.dataset.state;
      submit.textContent = mode === "setup" ? "Salvar senha" : "Entrar";
    }
  }
});
async function initialize() {
  if (!authConfigured) {
    showStatus(status, "A área privada está em preparação.");
    return;
  }
  try {
    const setup = await finishAuthCallback(callback);
    const { data } = await backend.auth.getSession();
    if (setup) {
      const { user } = await requireMember();
      sessionStorage.setItem("site-password-setup", user.id);
      setMode("setup");
    } else if (data.session) {
      const { user } = await requireMember();
      if (sessionStorage.getItem("site-password-setup") === user.id)
        setMode("setup");
      else {
        location.replace(localPage("arquivos.html"));
        return;
      }
    }
    fields.disabled = false;
    showStatus(status, "");
  } catch (error) {
    await endSession().catch(() => {});
    fields.disabled = false;
    showStatus(
      status,
      error.message === "membership"
        ? "Seu acesso ainda não foi liberado. Fale com a Abençoada."
        : "Este link expirou ou não pôde ser validado. Solicite um novo link ao administrador.",
      "warning",
    );
  }
}
initialize();
