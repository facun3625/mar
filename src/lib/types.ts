export type Block = { id: string; type: "image" | "video"; url: string };

export type Category = { id: string; name: string; slug: string; position: number };

export type Project = {
  id: string;
  title: string;
  slug: string;
  category_id: string | null;
  disciplines: string;
  description: string;
  cover_url: string | null;
  blocks: Block[];
  published: boolean;
  featured: boolean; // aparece en el slider de la Home
  hero_url: string | null; // imagen horizontal opcional para el slider
  hero_mobile_url: string | null; // imagen vertical propia para celular (opcional)
  hero_focus_x: number; // encuadre en celular (0-100) cuando no hay imagen propia
  hero_focus_y: number;
  position: number;
  created_at: string;
};

export type Social = { label: string; url: string };

export type SkillGroup = { title: string; text: string };

export type About = {
  id: number;
  grid_columns: number; // 3 a 5, cards por fila en desktop
  site_title: string; // título de la pestaña / buscadores
  site_description: string;
  logo_text: string; // texto del logo (header, footer, login)
  favicon_url: string | null;
  font_display: string; // títulos
  font_body: string; // textos
  font_logo: string; // logo (vacío = igual que títulos)
  fonts_href: string; // URL de Google Fonts ya validada
  menu_size: number; // px del menú en desktop
  title_scale: number; // % (100 = normal)
  project_nav_size: number; // px del anterior/siguiente en proyectos
  grid_title_size: number; // px del título en la grilla
  project_title_size: number; // px del título dentro de un proyecto
  home_title_size: number; // px del «Selected work» del Home
  desc_size: number; // px del texto de descripción de un proyecto
  contact_title: string;
  contact_text: string;
  contact_note: string;
  accent_color: string; // hex, título de Contacto
  text_scale: number; // % (100 = normal)
  bg_color: string; // hex, fondo del sitio
  text_color: string; // hex, color de texto del sitio
  intro: string;
  services: string[];
  clients: string[]; // proyectos destacados
  title_top: string;
  title_main: string;
  roles: string[];
  skills: string[];
  skill_groups: SkillGroup[];
  skills_label: string;
  projects_label: string;
  side_label: string;
  phone: string;
  email: string;
  whatsapp: string; // número internacional, solo dígitos (ej. 447700900123)
  whatsapp_message: string;
  socials: Social[];
  images: string[];
};

export const EMPTY_ABOUT: About = {
  id: 1,
  grid_columns: 4,
  site_title: "Mar Mendez — Photography & Branding Portfolio",
  site_description: "Portfolio de fotografía y branding.",
  logo_text: "Mar Mendez",
  favicon_url: null,
  font_display: "",
  font_body: "",
  font_logo: "",
  fonts_href: "",
  menu_size: 18,
  title_scale: 100,
  project_nav_size: 13,
  grid_title_size: 13,
  project_title_size: 40,
  home_title_size: 32,
  desc_size: 17,
  contact_title: "Get in touch",
  contact_text: "I'm always open to new collaborations and opportunities for growth.",
  contact_note: "CV available upon request.",
  accent_color: "#4a7cff",
  text_scale: 100,
  bg_color: "#000000",
  text_color: "#ffffff",
  intro: "",
  services: [],
  clients: [],
  title_top: "",
  title_main: "",
  roles: [],
  skills: [],
  skill_groups: [],
  skills_label: "Skills",
  projects_label: "Selected projects",
  side_label: "",
  phone: "",
  email: "",
  whatsapp: "",
  whatsapp_message: "Hi! I found your website and I would like to know more.",
  socials: [],
  images: [],
};
