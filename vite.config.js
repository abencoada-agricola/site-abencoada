import { defineConfig, loadEnv } from "vite";
import { resolve } from "node:path";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_SUPABASE_");
  const url = (
    process.env.VITE_SUPABASE_URL ??
    env.VITE_SUPABASE_URL ??
    ""
  ).trim();
  const key = (
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    ""
  ).trim();
  if (Boolean(url) !== Boolean(key))
    throw new Error("Configure a URL e a chave pública do Supabase juntas.");
  if (url && !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url))
    throw new Error("URL pública do Supabase inválida.");
  if (key && !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))
    throw new Error(
      "Use somente a chave publishable. Chaves secretas não podem ir para o site.",
    );
  return {
    base: "./",
    build: {
      rolldownOptions: {
        input: {
          main: resolve(import.meta.dirname, "index.html"),
          login: resolve(import.meta.dirname, "login.html"),
          arquivos: resolve(import.meta.dirname, "arquivos.html"),
        },
      },
    },
  };
});
