import Link from "next/link";
import { cacheLife } from "next/cache";
import { SITE_NAME } from "@/lib/site";

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export default function Footer() {
  return (
    <footer className="bg-sand-soft border-t border-black/10">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10 py-8 flex flex-col items-center gap-3 text-center">
        <Link href="/" className="font-display text-xl font-bold tracking-[0.18em] uppercase">
          {SITE_NAME}
        </Link>
        <p className="eyebrow opacity-50">© <Year /> {SITE_NAME}. All rights reserved</p>
      </div>
    </footer>
  );
}
