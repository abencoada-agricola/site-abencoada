import { createClient } from "@supabase/supabase-js";

const endpoint = import.meta.env.VITE_SUPABASE_URL?.trim();
const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
export const authConfigured = Boolean(
  endpoint &&
  /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(endpoint) &&
  /^sb_publishable_[A-Za-z0-9_-]+$/.test(publicKey || ""),
);
export const backend = authConfigured
  ? createClient(endpoint, publicKey, {
      auth: {
        storage: window.sessionStorage,
        storageKey: "abencoada-site-auth",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        flowType: "pkce",
      },
    })
  : null;

export function localPage(name) {
  return new URL(name, window.location.href).href;
}

export function showStatus(element, message, kind = "info") {
  element.textContent = message;
  element.dataset.kind = kind;
  element.hidden = !message;
}

export async function requireMember() {
  const { data, error } = await backend.auth.getUser();
  if (error || !data.user) throw new Error("session");
  const result = await backend
    .from("site_members")
    .select("user_id, display_name, role")
    .eq("user_id", data.user.id)
    .eq("active", true)
    .maybeSingle();
  if (result.error) throw new Error("unavailable");
  if (!result.data) throw new Error("membership");
  return { user: data.user, member: result.data };
}

export async function endSession() {
  const { error } = await backend.auth.signOut({ scope: "local" });
  if (error) throw error;
  sessionStorage.removeItem("site-password-setup");
}

// Consume callback credentials once and remove them from the address bar.
export function takeAuthCallback() {
  const url = new URL(location.href);
  const hash = new URLSearchParams(url.hash.slice(1));
  const tokenHash = url.searchParams.get("token_hash");
  const code = url.searchParams.get("code");
  const type = url.searchParams.get("type") || hash.get("type");
  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");
  const failed = url.searchParams.has("error") || hash.has("error");
  const mode = url.searchParams.get("mode");
  if (tokenHash || code || accessToken || failed) {
    history.replaceState(null, "", location.pathname);
  }
  return { tokenHash, code, type, accessToken, refreshToken, failed, mode };
}

export async function finishAuthCallback(callback) {
  if (callback.failed) throw new Error("link");
  if (callback.tokenHash && ["invite", "recovery"].includes(callback.type)) {
    const { error } = await backend.auth.verifyOtp({
      token_hash: callback.tokenHash,
      type: callback.type,
    });
    if (error) throw new Error("link");
    return true;
  }
  if (callback.code) {
    const { error } = await backend.auth.exchangeCodeForSession(callback.code);
    if (error) throw new Error("link");
    return callback.mode === "recovery";
  }
  if (
    callback.accessToken &&
    callback.refreshToken &&
    ["invite", "recovery"].includes(callback.type)
  ) {
    const { error } = await backend.auth.setSession({
      access_token: callback.accessToken,
      refresh_token: callback.refreshToken,
    });
    if (error) throw new Error("link");
    return true;
  }
  return false;
}
