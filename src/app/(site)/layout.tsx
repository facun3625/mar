import { Suspense } from "react";
import Header from "@/components/Header";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { getAbout } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const about = await getAbout();
  return (
    <>
      <Suspense fallback={<div className="h-16 md:h-20" />}>
        <Header email={about.email} socials={about.socials} logo={about.logo_text} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <ContactSection about={about} />
      <Footer logo={about.logo_text} />
      <WhatsAppFloat about={about} />
    </>
  );
}
