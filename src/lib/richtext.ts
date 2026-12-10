import "server-only";
import sanitizeHtml from "sanitize-html";
import { toHtml } from "@/lib/richtext-shared";

// Solo permitimos formato básico: negrita, cursiva, subrayado, color y tamaño.
const OPTS: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "strong", "em", "u", "span"],
  allowedAttributes: { span: ["style"], p: ["style"] },
  allowedStyles: {
    "*": {
      color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i],
      "font-size": [/^\d+(\.\d+)?(rem|em|px)$/i],
    },
  },
};

export function cleanRich(s: string): string {
  return sanitizeHtml(toHtml(s ?? ""), OPTS);
}
