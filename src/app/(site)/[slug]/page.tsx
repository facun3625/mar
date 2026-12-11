import { cleanRich } from "@/lib/richtext";
import { stripTags } from "@/lib/richtext-shared";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ShareButton from "@/components/ShareButton";
import VideoEmbed from "@/components/VideoEmbed";
import { getCategories, getProject, getProjects } from "@/lib/data";

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  return p
    ? { title: p.title, description: stripTags(p.description).slice(0, 160), openGraph: { images: p.cover_url ? [p.cover_url] : [] } }
    : {};
}

export default function ProjectPage({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<div className="h-svh" />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, projects, categories] = await Promise.all([getProject(slug), getProjects(), getCategories()]);
  if (!project) notFound();

  const category = categories.find((c) => c.id === project.category_id);
  const i = projects.findIndex((p) => p.id === project.id);
  const next = projects.length > 1 ? projects[(i + 1) % projects.length] : null;
  const prev = projects.length > 1 ? projects[(i - 1 + projects.length) % projects.length] : null;

  return (
    <article>
      {project.cover_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={project.cover_url}
          alt={project.title}
          className="w-full h-[60svh] md:h-[85svh] object-cover mt-16 md:mt-20"
        />
      )}

      {/* Texto en una columna angosta al costado (izquierda), como en la referencia */}
      <header className="px-5 md:px-10 pt-10 md:pt-14 pb-12 md:pb-16 grid md:grid-cols-[minmax(0,26rem)_1fr]">
        <div className="text-left">
          {category && <p className="eyebrow opacity-60 mb-3">{category.name}</p>}
          <h1 className="font-display text-[length:min(var(--pt-size,40px),12vw)] italic font-light leading-tight">{project.title}</h1>
          {project.disciplines && <p className="eyebrow mt-4 opacity-70 leading-relaxed">{project.disciplines}</p>}
          {project.description && (
            <div
              className="mt-8 text-base md:text-[17px] leading-[1.75] [&_p]:mb-5 [&_p:last-child]:mb-0"
              dangerouslySetInnerHTML={{ __html: cleanRich(project.description) }}
            />
          )}
          <div className="mt-8 [&>div]:!mt-0 [&>div]:!items-start [&_ul]:!justify-start">
            <ShareButton title={project.title} image={project.cover_url} />
          </div>
        </div>
      </header>

      {/* Fotos al 100% de ancho, una debajo de la otra */}
      <div className="flex flex-col gap-2 md:gap-3">
        {project.blocks.map((b) =>
          b.type === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={b.id} src={b.url} alt="" loading="lazy" decoding="async" className="block w-full h-auto" />
          ) : (
            <VideoEmbed key={b.id} url={b.url} />
          ),
        )}
      </div>

      {prev && next && (
        <nav aria-label="Proyectos" className="flex items-start justify-between gap-6 px-5 md:px-10 pt-5 pb-24 md:pb-32 text-[length:var(--pn-size,13px)]">
          <Link href={`/${prev.slug}`} className="transition-opacity hover:opacity-60">
            {prev.title} ↵
          </Link>
          <Link href={`/${next.slug}`} className="text-right transition-opacity hover:opacity-60">
            ↳ {next.title}
          </Link>
        </nav>
      )}
    </article>
  );
}
