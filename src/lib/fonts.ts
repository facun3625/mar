// Tipografías que ya trae el dispositivo (no se descargan de Google Fonts)
export const SYSTEM_FONTS = [
  "Arial", "Helvetica", "Verdana", "Tahoma", "Trebuchet MS", "Times New Roman", "Georgia", "Palatino", "Garamond",
  "Courier New", "Impact", "Gill Sans", "Futura", "Avenir", "system-ui",
];
export const isSystemFont = (n: string) => SYSTEM_FONTS.some((f) => f.toLowerCase() === n.trim().toLowerCase());
export type FontOption = { name: string; cat: string };

// Si no se pudo traer el catálogo de Google, estas sirven de respaldo
export const FONT_FALLBACK: FontOption[] = [
  ...SYSTEM_FONTS.map((name) => ({ name, cat: "Sistema" })),
  ...["Cormorant Garamond", "Playfair Display", "Cinzel", "DM Serif Display", "Libre Baskerville", "EB Garamond", "Lora", "Inter", "Montserrat", "Poppins", "Raleway", "Jost", "Work Sans", "DM Sans", "Manrope", "Outfit", "Space Grotesk", "Archivo Black", "Bebas Neue", "Oswald", "Lato", "Open Sans", "Roboto", "Average"].map((name) => ({ name, cat: "Google" })),
];
