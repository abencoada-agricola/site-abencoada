import "./style.css";
import "./dark.css";
import "./interface.css";
import "./private.css";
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

const callback = takeAuthCallback();
const form = document.querySelector("#auth-form");
const fields = document.querySelector("#auth-fields");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const confirmation = document.querySelector("#confirmation");
const status = document.querySelector("#auth-status");
const submit = document.querySelector("#auth-submit");
const back = document.querySelector("#back-to-login");
const forgot = document.querySelector("#forgot-password");
let mode = "login";
let pending = false;

function setMode(next) {
  mode = next;
  password.value = "";
  confirmation.value = "";
  const setup = next === "setup";
  const recovery = next === "recovery";
  document.querySelector("#login-title").textContent = setup
    ? "Defina sua senha"
    : recovery
      ? "Recuperar acesso"
      : "Entre na sua área";
  document.querySelector("#login-description").textContent = setup
    ? "Escolha uma senha exclusiva para acessar seus arquivos."
    : recovery
      ? "Informe o e-mail que recebeu o convite da Abençoada."
      : "Acesse os arquivos liberados para você pela Abençoada.";
  email.closest(".form-field").hidden = setup;
  email.required = !setup;
  password.closest(".form-field").hidden = recovery;
  password.required = !recovery;
  password.autocomplete = setup ? "new-password" : "current-password";
  confirmation.closest(".form-field").hidden = !setup;
  confirmation.required = setup;
  document.querySelector("#password-hint").hidden = !setup;
  document.querySelector("#password-toggle").hidden = recovery;
  password.type = "password";
  document
    .querySelector("#password-toggle")
    .setAttribute("aria-pressed", "false");
  document.querySelector("#password-toggle").textContent = "Mostrar";
  submit.textContent = setup
    ? "Salvar senha"
    : recovery
      ? "Enviar link"
      : "Entrar";
  forgot.hidden = next !== "login";
  back.hidden = next === "login";
}
forgot.addEventListener("click", () => {
  setMode("recovery");
  showStatus(status, "");
  email.focus();
});
back.addEventListener("click", async () => {
  if (pending) return;
  if (mode === "setup") {
    try {
      await endSession();
    } catch {
      showStatus(
        status,
        "Não foi possível encerrar o acesso. Tente novamente.",
      );
      return;
    }
  }
  setMode("login");
  showStatus(status, "");
  email.focus();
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
  if (mode !== "setup" && (!email.value.trim() || !email.validity.valid)) {
    showStatus(status, "Informe um e-mail válido.", "warning");
    email.focus();
    return;
  }
  if (mode !== "recovery" && !password.value) {
    showStatus(status, "Informe sua senha.", "warning");
    password.focus();
    return;
  }
  if (mode === "setup") {
    if (password.value.length < 12) {
      showStatus(
        status,
        "Use pelo menos 12 caracteres na sua senha.",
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
  showStatus(status, "Aguarde…");
  const submittedMode = mode;
  try {
    if (mode === "recovery") {
      const { error } = await backend.auth.resetPasswordForEmail(
        email.value.trim(),
        { redirectTo: localPage("login.html?mode=recovery") },
      );
      if (error) throw error;
      showStatus(
        status,
        "Se este e-mail tiver acesso, você receberá um link para definir uma nova senha.",
        "success",
      );
    } else if (mode === "setup") {
      await requireMember();
      const { error } = await backend.auth.updateUser({
        password: password.value,
      });
      if (error) throw error;
      await endSession();
      setMode("login");
      showStatus(
        status,
        "Senha salva. Entre com seu e-mail e sua nova senha.",
        "success",
      );
    } else {
      const { error } = await backend.auth.signInWithPassword({
        email: email.value.trim(),
        password: password.value,
      });
      if (error) throw error;
      await requireMember();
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
            ? "Não foi possível entrar. Confira o e-mail e a senha ou recupere seu acesso."
            : submittedMode === "setup"
              ? "Não foi possível salvar a senha. Use uma senha forte ou solicite um novo link."
              : "Não foi possível enviar o link agora. Tente novamente em alguns minutos.";
    showStatus(status, message, "warning");
  } finally {
    password.value = "";
    confirmation.value = "";
    pending = false;
    fields.disabled = false;
    form.removeAttribute("aria-busy");
  }
});
async function initialize() {
  if (!authConfigured) {
    showStatus(
      status,
      "A área privada está em preparação. O acesso será liberado aos convidados em breve.",
    );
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
        : "Este link expirou ou não pôde ser validado. Solicite um novo convite ou recupere seu acesso.",
      "warning",
    );
  }
}
initialize();
