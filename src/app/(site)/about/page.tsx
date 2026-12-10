import { cleanRich } from "@/lib/richtext";
import type { Metadata } from "next";
import { getAbout } from "@/lib/data";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const about = await getAbout();
  const [main, ...gallery] = about.images;

  return (
    <div className="mx-auto max-w-[1600px] px-5 md:px-10 pt-32 md:pt-40">
      <h1 className="font-display text-4xl md:text-6xl italic text-center mb-12 md:mb-20">About</h1>

      <div className="grid gap-10 md:gap-16 md:grid-cols-2 items-start">
        {main && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={main} alt="" className="w-full h-auto md:sticky md:top-28" />
        )}
        <div className={main ? "" : "md:col-span-2 max-w-3xl mx-auto"}>
          <div className="text-base md:text-lg leading-[1.9] [&_p]:mb-6" dangerouslySetInnerHTML={{ __html: cleanRich(about.intro) }} />

          {about.services.length > 0 && (
            <section className="mt-14">
              <h2 className="eyebrow mb-5 opacity-60">Services &amp; Disciplines</h2>
              <ul className="font-display text-2xl leading-relaxed">
                {about.services.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
          )}

          {about.clients.length > 0 && (
            <section className="mt-14">
              <h2 className="eyebrow mb-5 opacity-60">Selected Clients</h2>
              <p className="leading-loose">{about.clients.join(" · ")}</p>
            </section>
          )}

          {about.email && (
            <section className="mt-14">
              <h2 className="eyebrow mb-5 opacity-60">Contact</h2>
              <a href={`mailto:${about.email}`} className="font-display text-2xl md:text-3xl italic break-all underline underline-offset-8 decoration-1">
                {about.email}
              </a>
            </section>
          )}
        </div>
      </div>

      {gallery.length > 0 && (
        <div className="mt-16 md:mt-24 flex flex-col gap-2 md:gap-3">
          {gallery.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" loading="lazy" className="block w-full h-auto" />
          ))}
        </div>
      )}
    </div>
  );
}
