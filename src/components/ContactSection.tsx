import type { About } from "@/lib/types";
import { WhatsAppIcon, whatsappUrl } from "./whatsapp";

export default function ContactSection({ about }: { about: About }) {
  const waHref = whatsappUrl(about);
  const socials = (about.socials ?? []).filter((s) => s.label && s.url);

  return (
    <section id="contact" className="scroll-mt-16 bg-[color-mix(in_srgb,var(--site-fg,#fff)_6%,var(--site-bg,#000))] mt-24 md:mt-32">
      <div className="mx-auto max-w-3xl px-6 py-20 md:py-28 text-center">
        {about.contact_title && (
          <h2 className="text-[length:min(1.6rem,7vw)] md:text-3xl font-semibold uppercase tracking-[0.3em]" style={{ color: about.accent_color }}>
            {about.contact_title}
          </h2>
        )}
        {about.contact_text && <p className="mt-6 text-base md:text-lg leading-[1.9]">{about.contact_text}</p>}

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn !inline-flex items-center gap-3"
            >
              <WhatsAppIcon /> WhatsApp
            </a>
          )}
          {about.email && (
            <a href={`mailto:${about.email}`} className="btn break-all">
              {about.email}
            </a>
          )}
        </div>

        {about.contact_note && <p className="mt-8 text-xs opacity-60">{about.contact_note}</p>}

        {socials.length > 0 && (
          <ul className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-3">
            {socials.map((s) => (
              <li key={s.label + s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="eyebrow opacity-70 hover:opacity-100">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
