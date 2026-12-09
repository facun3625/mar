import type { About } from "@/lib/types";
import { WhatsAppIcon, whatsappUrl } from "./whatsapp";

// Botón flotante fijo, abajo a la derecha, en todas las páginas del sitio.
export default function WhatsAppFloat({ about }: { about: About }) {
  const href = whatsappUrl(about);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
      className="fixed z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110 bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] md:h-16 md:w-16"
    >
      <span className="scale-125 md:scale-150">
        <WhatsAppIcon />
      </span>
    </a>
  );
}
