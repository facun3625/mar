import type { About } from "@/lib/types";

export function whatsappUrl(about: Pick<About, "whatsapp" | "whatsapp_message">): string | null {
  const digits = about.whatsapp.replace(/\D/g, "");
  if (!digits) return null;
  const text = about.whatsapp_message ? `?text=${encodeURIComponent(about.whatsapp_message)}` : "";
  return `https://wa.me/${digits}${text}`;
}

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.95L2 22l5.2-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.08.88.9-3-.2-.3a8.2 8.2 0 1 1 6.88 3.75Zm4.5-6.15c-.25-.12-1.46-.72-1.68-.8-.23-.09-.4-.12-.56.12-.17.25-.65.8-.8.97-.14.17-.3.18-.54.06a6.7 6.7 0 0 1-1.97-1.22 7.4 7.4 0 0 1-1.37-1.7c-.14-.25 0-.38.1-.5l.37-.43c.12-.14.16-.25.25-.41.08-.17.04-.3-.02-.43-.07-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.43h-.47c-.17 0-.43.06-.66.3-.22.25-.86.85-.86 2.07s.88 2.4 1 2.57c.12.17 1.74 2.65 4.2 3.72.58.25 1.04.4 1.4.52.6.18 1.12.16 1.55.1.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.14-1.18-.06-.1-.23-.17-.47-.3Z" />
    </svg>
  );
}
