import type { Metadata, Viewport } from "next";
import { Average, Cormorant_Garamond } from "next/font/google";
import { getAbout } from "@/lib/data";
import "./globals.css";

const average = Average({ variable: "--font-average", subsets: ["latin"], weight: "400" });
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const a = await getAbout();
  return {
    title: { default: a.site_title, template: `%s — ${a.logo_text}` },
    description: a.site_description,
    icons: a.favicon_url ? { icon: a.favicon_url, apple: a.favicon_url } : { icon: "/default-favicon.ico" },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${average.variable} ${cormorant.variable}`}>
      <body className="min-h-svh flex flex-col">{children}</body>
    </html>
  );
}
