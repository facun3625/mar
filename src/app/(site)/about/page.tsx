import { cleanRich } from "@/lib/richtext";
import type { Metadata } from "next";
import { getAbout } from "@/lib/data";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const about = await getAbout();
  const [main, ...gallery] = about.images;
  const hasSide =
    about.skills.length > 0 || about.skill_groups.length > 0 || about.clients.length > 0 || !!about.phone || !!about.email;
  const hasTitle = !!(about.title_top || about.title_main);

  return (
    <div className="mx-auto max-w-[1600px] px-5 md:px-10 pt-28 md:pt-36">
      <div className="grid gap-10 md:gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,0.8fr)] items-stretch">
        {/* Columna izquierda: título, roles, texto */}
        <div className="flex flex-col justify-center">
          {hasTitle ? (
            <h1 className="font-black uppercase leading-[0.92] tracking-tight">
              <span className="block text-3xl md:text-5xl">{about.title_top}</span>
              <span className="block text-6xl md:text-8xl">{about.title_main}</span>
            </h1>
          ) : (
            <h1 className="font-display text-4xl md:text-6xl italic">About</h1>
          )}

          {about.roles.length > 0 && (
            <p className="eyebrow mt-10 md:mt-14 leading-relaxed">
              {about.roles.map((r) => (
                <span key={r} className="block">{r}</span>
              ))}
            </p>
          )}

          <div className="mt-8 max-w-xl text-sm md:text-base leading-[1.8] [&_p]:mb-5" dangerouslySetInnerHTML={{ __html: cleanRich(about.intro) }} />

          {about.services.length > 0 && (
            <ul className="mt-6 font-display text-xl leading-relaxed">
              {about.services.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
        </div>

        {/* Retrato */}
        {main && (
          <div className="relative lg:min-h-[640px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={main} alt="" className="w-full h-auto lg:absolute lg:inset-0 lg:h-full object-cover object-top" />
          </div>
        )}

        {/* Columna lateral */}
        {hasSide && (
          <aside className={`flex gap-6 ${main ? "" : "lg:col-start-3"}`}>
            {about.side_label && (
              <span className="eyebrow hidden lg:block opacity-60 [writing-mode:vertical-rl] rotate-180 shrink-0">{about.side_label}</span>
            )}
            <div className="border-t lg:border-t-0 lg:border-l border-current/70 pt-6 lg:pt-0 lg:pl-6 flex flex-col gap-8 w-full">
              {about.skills.length > 0 && (
                <section>
                  {about.skills_label && <h2 className="eyebrow mb-4 opacity-60">{about.skills_label}</h2>}
                  <ul className="text-lg md:text-xl font-medium leading-snug">
                    {about.skills.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </section>
              )}

              {about.skill_groups.map((g, i) => (
                <section key={i}>
                  {g.title && <h3 className="eyebrow mb-2 text-[11px]">{g.title}</h3>}
                  {g.text && <p className="text-xs leading-relaxed opacity-80">{g.text}</p>}
                </section>
              ))}

              {about.clients.length > 0 && (
                <section>
                  {about.projects_label && <h2 className="eyebrow mb-3 text-[11px]">{about.projects_label}</h2>}
                  <ul className="text-xs leading-relaxed opacity-80">
                    {about.clients.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </section>
              )}

              {(about.phone || about.email) && (
                <section className="text-sm font-medium leading-relaxed">
                  {about.phone && <p>{about.phone}</p>}
                  {about.email && (
                    <a href={`mailto:${about.email}`} className="break-all underline underline-offset-4 decoration-1">
                      {about.email}
                    </a>
                  )}
                </section>
              )}
            </div>
          </aside>
        )}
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
