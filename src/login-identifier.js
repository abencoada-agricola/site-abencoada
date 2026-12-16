// Supabase keeps an internal identity; people enter only their username.
export function usernameToEmail(value) {
  const username = String(value).trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,63}$/.test(username)) {
    throw new Error("username");
  }
  return `${username}@login.abencoadaagricola.com.br`;
}
