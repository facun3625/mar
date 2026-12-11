import { Suspense } from "react";
import Header from "@/components/Header";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { getAbout } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const about = await getAbout();
  const q = (n: string) => `"${n.replace(/["\\]/g, "")}"`;
  const css = [
    about.font_display && `--font-cormorant:${q(about.font_display)};`,
    about.font_body && `--font-average:${q(about.font_body)};`,
    about.font_logo && `--font-logo-ov:${q(about.font_logo)};`,
  ]
    .filter(Boolean)
    .join("");
  return (
    <div className="site-root flex flex-1 flex-col">
      {about.fonts_href && (
        <>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
          <link rel="stylesheet" href={about.fonts_href} precedence="default" />
        </>
      )}
      <style dangerouslySetInnerHTML={{ __html: `html:root{${css}--site-bg:${about.bg_color};--site-fg:${about.text_color};--menu-size:${about.menu_size}px;--pn-size:${about.project_nav_size}px;--gt-size:${about.grid_title_size}px;--pt-size:${about.project_title_size}px;--ht-size:${about.home_title_size}px;--ds-size:${about.desc_size}px;--title-scale:${about.title_scale / 100};${about.text_scale !== 100 ? `font-size:${about.text_scale}%;` : ""}}` }} />
      <Suspense fallback={<div className="h-16 md:h-20" />}>
        <Header email={about.email} socials={about.socials} logo={about.logo_text} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <ContactSection about={about} />
      <Footer logo={about.logo_text} />
      <WhatsAppFloat about={about} />
    </div>
  );
}
