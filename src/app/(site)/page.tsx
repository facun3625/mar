import HeroSlider from "@/components/HeroSlider";
import ProjectGrid from "@/components/ProjectGrid";
import { getAbout, getCategories, getProjects } from "@/lib/data";

export default async function Home() {
  const [about, projects, categories] = await Promise.all([getAbout(), getProjects(), getCategories()]);
  // Slider: proyectos destacados (o, si no hay, los últimos). El orden se mezcla en cada visita.
  const featured = projects.filter((p) => p.featured);
  const slides = (featured.length ? featured : projects.slice(0, 15))
    .map((p) => ({
      src: p.hero_url ?? p.cover_url ?? "",
      title: p.title,
      slug: p.slug,
      mobileSrc: p.hero_mobile_url,
      fx: p.hero_focus_x,
      fy: p.hero_focus_y,
    }))
    .filter((s) => s.src);

  return (
    <>
      <HeroSlider slides={slides} />

      {/* Trabajos: todos, con filtro por categoría y Load more */}
      <section id="work" className="mx-auto max-w-[1600px] scroll-mt-16 px-5 md:px-10 pt-20 md:pt-28">
        <h2 className="font-display text-[length:min(var(--ht-size,32px),12vw)] italic text-center mb-12 md:mb-16 leading-tight">Selected work</h2>
        <ProjectGrid projects={projects} categories={categories} columns={about.grid_columns} />
      </section>
    </>
  );
}
