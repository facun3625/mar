import Link from "next/link";
import type { Category, Project } from "@/lib/types";

// <img> a propósito: así los GIF animados no pasan por el optimizador y siguen animados.
export default function ProjectCard({ project, category, className = "" }: { project: Project; category?: Category; className?: string }) {
  return (
    <Link href={`/${project.slug}`} className={`group block ${className}`}>
      <div className="relative aspect-[4/5] overflow-hidden bg-[color-mix(in_srgb,var(--site-fg,#fff)_10%,var(--site-bg,#000))]">
        {project.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.cover_url}
            alt={project.title}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/20" />
      </div>
      <div className="mt-3 text-center">
        <h3 className="text-[length:var(--gt-size,13px)] leading-tight">{project.title}</h3>
        {category && <p className="eyebrow mt-1 opacity-60">{category.name}</p>}
      </div>
    </Link>
  );
}
