import type { About, Block, Category, Project } from "./types";

// Datos de ejemplo: se usan SOLO cuando Supabase todavía no está configurado,
// para poder ver cómo queda el sitio. Imágenes de picsum.photos (placeholders).
const img = (seed: string, w: number, h: number) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

export const DEMO_CATEGORIES: Category[] = [
  { id: "c1", name: "Weddings", slug: "weddings", position: 0 },
  { id: "c2", name: "Editorial", slug: "editorial", position: 1 },
  { id: "c3", name: "Fashion", slug: "fashion", position: 2 },
  { id: "c4", name: "Branding", slug: "branding", position: 3 },
];

const photos = (seed: string, n: number): Block[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${seed}-${i}`,
    type: "image" as const,
    url: img(`${seed}${i}`, 1800, i % 3 === 1 ? 1200 : 1350),
  }));

const LOREM =
  "A documentary approach with a fashion-inspired touch. We met before the day to shape the story around their vision, and the result is a set of natural, honest images that feel exactly like the day did.\n\nThe hugs, the laughs, the tears and all the little moments that nobody planned.";

const base = (i: number, title: string, cat: string, disciplines: string, blocks: Block[]): Project => ({
  id: `p${i}`,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  category_id: cat,
  disciplines,
  description: LOREM,
  cover_url: img(`cover${i}`, 900, 1125),
  blocks,
  published: true,
  featured: i <= 8,
  hero_url: i <= 8 ? img(`hero${i}`, 2400, 1500) : null,
  hero_mobile_url: null,
  hero_focus_x: 50,
  hero_focus_y: 50,
  position: i,
  created_at: new Date(2026, 0, 1 + i).toISOString(),
});

const video: Block = { id: "v1", type: "video", url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ" };

export const DEMO_PROJECTS: Project[] = [
  base(1, "Pembroke Lodge", "c1", "Wedding, Documentary, Film", [...photos("pem", 4), video, ...photos("pemb", 3)]),
  base(2, "Islington Town Hall", "c1", "Wedding, Elopement", photos("isl", 6)),
  base(3, "Coffee Buro", "c4", "Art Direction, Branding, Photography", photos("cof", 5)),
  base(4, "Golden Hour", "c2", "Editorial, Portrait", photos("gol", 6)),
  base(5, "Chantal & Tom", "c1", "Pre-wedding, Couples", photos("cha", 5)),
  base(6, "Atelier SS26", "c3", "Fashion, Campaign", [...photos("ate", 4), video]),
  base(7, "Nic", "c4", "Visual Identity, Packaging", photos("nic", 5)),
  base(8, "Soft Light", "c2", "Editorial, Still life", photos("sof", 5)),
  base(9, "Florencia & Gaston", "c1", "Destination wedding", photos("flo", 6)),
  base(10, "Runway Notes", "c3", "Fashion, Backstage", photos("run", 5)),
];

export const DEMO_ABOUT: About = {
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
  intro:
    "I specialise in creating a unique visual story for every couple. A signature style that is entirely yours, with a big focus on those natural and candid moments that make your day unforgettable.\n\nMy vision of every project is based on a documentary style, as natural and honest as possible, so the photos show exactly how the day felt. Although I’m based in London, I feel very lucky to travel around the world doing what I love the most.",
  services: ["Wedding Photography", "Editorial & Fashion", "Art Direction", "Visual Identity", "Corporate Events", "Photography Direction"],
  title_top: "Portfolio",
  title_main: "Mar M.",
  roles: ["Brand & Graphic Designer", "Concept Developer", "Photographer"],
  skills: ["Figma", "Adobe Illustrator", "Adobe Photoshop"],
  skill_groups: [{ title: "Design", text: "Brand identity · Visual systems · Typography" }],
  skills_label: "Skills",
  projects_label: "Selected projects",
  side_label: "Selected work · 2026",
  phone: "",
  clients: ["Hitched", "Pembroke Lodge", "Coffee Būro", "Nic", "Atelier", "Islington Town Hall", "Fenwick", "Twice Brewed"],
  email: "hello@example.com",
  whatsapp: "447700900123",
  whatsapp_message: "Hi Mar! I found your website and I would like to know more.",
  socials: [
    { label: "Instagram", url: "https://instagram.com" },
    { label: "Pinterest", url: "https://pinterest.com" },
    { label: "Facebook", url: "https://facebook.com" },
  ],
  images: [img("about1", 1200, 1500), img("about2", 1800, 1200)],
};
