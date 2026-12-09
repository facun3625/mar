"use client";

import { useState } from "react";

// Compartir un proyecto: menú nativo del celular si existe, o un panel con opciones.
export default function ShareButton({ title, image }: { title: string; image?: string | null }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");

  async function onClick() {
    const href = window.location.href.split("#")[0];
    setUrl(href);
    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url: href });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    setOpen((v) => !v);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copiá el link:", url);
    }
  }

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    {
      label: "Pinterest",
      href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}${image ? `&media=${encodeURIComponent(image)}` : ""}`,
    },
    { label: "Email", href: `mailto:?subject=${t}&body=${u}` },
  ];

  return (
    <div className="mt-10 flex flex-col items-center gap-5">
      <button type="button" onClick={onClick} className="btn cursor-pointer" aria-expanded={open}>
        Share
      </button>
      {open && (
        <ul className="fade-up flex flex-wrap justify-center gap-x-6 gap-y-3">
          <li>
            <button type="button" onClick={copy} className="eyebrow cursor-pointer border-b border-current pb-1">
              {copied ? "Link copied ✓" : "Copy link"}
            </button>
          </li>
          {links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                target={l.label === "Email" ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="eyebrow opacity-70 hover:opacity-100"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
