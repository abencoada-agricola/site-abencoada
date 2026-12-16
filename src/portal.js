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
} from "./auth.js";
import {
  safeDownloadName,
  formatFileSize,
  categoryLabel,
} from "./file-utils.js";

const status = document.querySelector("#portal-status");
const workspace = document.querySelector("#file-workspace");
const list = document.querySelector("#file-list");
const empty = document.querySelector("#files-empty");
const more = document.querySelector("#load-more");
const logout = document.querySelector("#sign-out");
const account = document.querySelector("#account-name");
const search = document.querySelector("#file-search");
const category = document.querySelector("#file-category");
const pageSize = 30;
let offset = 0;
let requestId = 0;
let userId = null;
let currentSearch = "";
let currentCategory = "";
let loading = false;

function clearPrivateContent() {
  requestId += 1;
  list.replaceChildren();
  workspace.hidden = true;
  account.textContent = "";
  account.hidden = true;
  more.hidden = true;
}
function returnToLogin() {
  clearPrivateContent();
  location.replace(localPage("login.html"));
}
function displayFile(file) {
  const item = document.createElement("li");
  item.className = "file-item";
  const icon = document.createElement("span");
  icon.className = "file-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M8 13h8m-8 4h5"/></svg>';
  const description = document.createElement("div");
  description.className = "file-description";
  const title = document.createElement("h3");
  title.textContent = file.title;
  const details = document.createElement("p");
  const date = new Intl.DateTimeFormat("pt-BR").format(
    new Date(file.created_at),
  );
  details.textContent = [
    categoryLabel(file.category),
    formatFileSize(file.size_bytes),
    date,
  ].join(" · ");
  description.append(title, details);
  if (file.description) {
    const note = document.createElement("p");
    note.className = "file-note";
    note.textContent = file.description;
    description.append(note);
  }
  const download = document.createElement("button");
  download.type = "button";
  download.className = "file-download";
  download.textContent = "Baixar";
  download.setAttribute("aria-label", "Baixar " + file.title);
  download.addEventListener("click", async () => {
    download.disabled = true;
    download.setAttribute("aria-busy", "true");
    delete download.dataset.state;
    download.textContent = "Baixando…";
    let started = false;
    try {
      await requireMember();
      const { data, error } = await backend.storage
        .from("site-files")
        .download(file.storage_path);
      if (error || !data) throw new Error("download");
      if (workspace.hidden) return;
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = safeDownloadName(file.original_name);
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      showStatus(status, "Download iniciado.", "success");
      started = true;
    } catch (error) {
      if (error.message === "session" || error.message === "membership") {
        clearPrivateContent();
        showStatus(
          status,
          "Seu acesso expirou ou foi retirado. Entre novamente.",
          "warning",
        );
        document.querySelector("#return-login").hidden = false;
      } else
        showStatus(
          status,
          "Não foi possível baixar este arquivo. Atualize a lista ou tente novamente.",
          "warning",
        );
    } finally {
      download.disabled = false;
      download.removeAttribute("aria-busy");
      download.textContent = started ? "Iniciado" : "Baixar";
      if (started) {
        download.dataset.state = "success";
        download.setAttribute("aria-label", "Baixar novamente " + file.title);
      }
    }
  });
  item.append(icon, description, download);
  return item;
}
async function loadFiles(reset = true) {
  const id = ++requestId;
  loading = true;
  if (reset) {
    offset = 0;
    list.replaceChildren();
  }
  more.hidden = true;
  empty.hidden = true;
  workspace.setAttribute("aria-busy", "true");
  showStatus(status, "Buscando seus arquivos…");
  try {
    const { user } = await requireMember();
    if (id !== requestId || user.id !== userId) return;
    let query = backend
      .from("site_files")
      .select(
        "id,title,description,category,original_name,storage_path,size_bytes,created_at",
      )
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + pageSize - 1);
    if (currentCategory) query = query.eq("category", currentCategory);
    if (currentSearch)
      query = query.ilike(
        "title",
        "%" + currentSearch.replace(/[\\%_]/g, "\\$&") + "%",
      );
    const { data, error } = await query;
    if (id !== requestId) return;
    if (error) throw new Error("files");
    for (const file of data) list.append(displayFile(file));
    offset += data.length;
    more.hidden = data.length < pageSize;
    empty.hidden = list.childElementCount > 0;
    const filtered = Boolean(currentSearch || currentCategory);
    document.querySelector("#empty-title").textContent = filtered
      ? "Nenhum arquivo encontrado"
      : "Nenhum arquivo por aqui ainda";
    document.querySelector("#empty-description").textContent = filtered
      ? "Tente outro nome ou escolha uma categoria diferente."
      : "Quando a Abençoada compartilhar um arquivo com você, ele aparecerá aqui.";
    showStatus(status, "");
  } catch (error) {
    if (id !== requestId) return;
    if (["session", "membership"].includes(error.message)) {
      clearPrivateContent();
      document.querySelector("#return-login").hidden = false;
      showStatus(
        status,
        "Seu acesso expirou ou foi retirado. Entre novamente.",
        "warning",
      );
    } else
      showStatus(
        status,
        "Não foi possível carregar os arquivos. Use Atualizar para tentar novamente.",
        "warning",
      );
  } finally {
    if (id === requestId) {
      loading = false;
      workspace.removeAttribute("aria-busy");
    }
  }
}
document.querySelector("#file-filters").addEventListener("submit", (event) => {
  event.preventDefault();
  currentSearch = search.value.trim();
  currentCategory = category.value;
  loadFiles();
});
document
  .querySelector("#refresh-files")
  .addEventListener("click", () => loadFiles());
more.addEventListener("click", () => {
  if (!loading) loadFiles(false);
});
logout.addEventListener("click", async () => {
  logout.disabled = true;
  clearPrivateContent();
  try {
    await endSession();
    returnToLogin();
  } catch {
    showStatus(
      status,
      "Não foi possível encerrar a sessão. Tente Sair novamente.",
      "warning",
    );
    logout.disabled = false;
  }
});
async function initialize() {
  if (!authConfigured) {
    showStatus(status, "A área privada está em preparação.");
    document.querySelector("#return-login").hidden = false;
    return;
  }
  try {
    const { user, member } = await requireMember();
    if (sessionStorage.getItem("site-password-setup") === user.id) {
      returnToLogin();
      return;
    }
    userId = user.id;
    account.textContent = member.display_name || "Usuário";
    account.hidden = false;
    logout.hidden = false;
    workspace.hidden = false;
    await loadFiles();
  } catch (error) {
    clearPrivateContent();
    if (error.message === "session") returnToLogin();
    else {
      showStatus(
        status,
        error.message === "membership"
          ? "Seu acesso ainda não foi liberado. Fale com a Abençoada."
          : "Não foi possível verificar seu acesso. Tente entrar novamente.",
        "warning",
      );
      document.querySelector("#return-login").hidden = false;
      logout.hidden = false;
    }
  }
}
if (backend)
  backend.auth.onAuthStateChange((event, session) => {
    if (
      event === "SIGNED_OUT" ||
      (userId && session?.user.id && session.user.id !== userId)
    )
      returnToLogin();
  });
window.addEventListener("pagehide", clearPrivateContent);
window.addEventListener("pageshow", (event) => {
  if (event.persisted) initialize();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && userId && !workspace.hidden) loadFiles();
});
initialize();
