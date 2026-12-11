import type { Category as DbCategory, Project as DbProject, About as DbAbout } from "@/generated/prisma/client";
import { EMPTY_ABOUT, type About, type Block, type Category, type Project, type Social, type SkillGroup } from "./types";

export const toCategory = (c: DbCategory): Category => ({ id: c.id, name: c.name, slug: c.slug, position: c.position });

export const toProject = (p: DbProject): Project => ({
  id: p.id,
  title: p.title,
  slug: p.slug,
  category_id: p.categoryId,
  disciplines: p.disciplines,
  description: p.description,
  cover_url: p.coverUrl,
  hero_url: p.heroUrl,
  hero_mobile_url: p.heroMobileUrl,
  hero_focus_x: p.heroFocusX,
  hero_focus_y: p.heroFocusY,
  blocks: (p.blocks as unknown as Block[]) ?? [],
  published: p.published,
  featured: p.featured,
  position: p.position,
  created_at: p.createdAt.toISOString(),
});

export const toAbout = (a: DbAbout | null): About =>
  a
    ? {
        id: a.id,
        intro: a.intro,
        services: a.services,
        clients: a.clients,
        title_top: a.titleTop,
        title_main: a.titleMain,
        roles: a.roles,
        skills: a.skills,
        skill_groups: (a.skillGroups as unknown as SkillGroup[]) ?? [],
        skills_label: a.skillsLabel,
        projects_label: a.projectsLabel,
        side_label: a.sideLabel,
        phone: a.phone,
        images: a.images,
        email: a.email,
        whatsapp: a.whatsapp,
        whatsapp_message: a.whatsappMessage,
        socials: (a.socials as unknown as Social[]) ?? [],
        grid_columns: a.gridColumns,
        site_title: a.siteTitle,
        site_description: a.siteDescription,
        logo_text: a.logoText,
        favicon_url: a.faviconUrl,
        font_display: a.fontDisplay,
        font_body: a.fontBody,
        font_logo: a.fontLogo,
        fonts_href: a.fontsHref,
        menu_size: a.menuSize,
        title_scale: a.titleScale,
        project_nav_size: a.projectNavSize,
        grid_title_size: a.gridTitleSize,
        project_title_size: a.projectTitleSize,
        home_title_size: a.homeTitleSize,
        contact_title: a.contactTitle,
        contact_text: a.contactText,
        contact_note: a.contactNote,
        accent_color: a.accentColor,
        text_scale: a.textScale,
        bg_color: a.bgColor,
        text_color: a.textColor,
      }
    : EMPTY_ABOUT;
