import type { Role } from "./session";

export function tujuanMasuk(role: Role, value?: string) {
  if (role === "admin") return "/Admin";
  if (!value || !/^\/(?![\/\\])/.test(value) || /[\\\u0000-\u0020\u007f]/.test(value)) return "/beranda";
  const base = "https://pkpvenue.invalid";
  try {
    const url = new URL(value, base);
    const path = decodeURIComponent(url.pathname);
    if (url.origin !== base || /^\/(?:\/|\\)/.test(path) || /^\/(admin|masuk|daftar|keluar|api)(\/|$)/i.test(path)) return "/beranda";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/beranda";
  }
}
