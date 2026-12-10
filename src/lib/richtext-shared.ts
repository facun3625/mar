// Texto enriquecido: se guarda como HTML simple. Los textos viejos (texto plano) se convierten a párrafos.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function isHtml(s: string) {
  return /^\s*<(p|div|span|strong|em|b|i|u|br)[\s>/]/i.test(s);
}

export function toHtml(s: string): string {
  if (!s.trim()) return "";
  if (isHtml(s)) return s;
  return s
    .split(/\n{2,}/)
    .map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function stripTags(s: string) {
  return s.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}
