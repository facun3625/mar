import Link from "next/link";
import { cacheLife } from "next/cache";

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export default function Footer({ logo }: { logo: string }) {
  return (
    <footer className="bg-[color-mix(in_srgb,var(--site-fg,#fff)_6%,var(--site-bg,#000))] border-t border-current/10">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10 py-8 flex flex-col items-center gap-3 text-center">
        <Link href="/" className="font-logo text-xl font-bold tracking-[0.18em] uppercase">
          {logo}
        </Link>
        <p className="eyebrow opacity-50">© <Year /> {logo}. All rights reserved</p>
      </div>
    </footer>
  );
}
