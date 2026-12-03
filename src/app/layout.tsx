import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Navigation } from "@/components/navigation";
import "@fontsource-variable/jetbrains-mono";
import { site } from "@/site";
import "./globals.css";

export const metadata: Metadata = {
  title: `${site.handle} · ${site.name}`,
  description: site.description,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-svh bg-background font-sans text-foreground antialiased selection:bg-accent/20 [&_a]:outline-offset-4 [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-accent">
        <div className="relative isolate flex min-h-svh flex-col overflow-clip">
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10"
          >
            <Image
              src="/images/forest.webp"
              alt=""
              fill
              unoptimized
              loading="eager"
              className="object-cover object-[54%_center]"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,#101416ed_0%,#101416c9_30%,#10141666_65%,#1014161a_100%)]" />
            <div className="absolute inset-0 bg-black/25 lg:bg-transparent" />
            <div className="absolute inset-0 bg-linear-to-t from-[#101416]/80 via-transparent to-[#101416]/25" />
          </div>
          <a
            href="#main"
            className="sr-only fixed top-4 left-4 z-50 bg-foreground px-5 py-3 text-background focus:not-sr-only"
          >
            Skip to content
          </a>
          <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-5 px-6 py-7 sm:px-12 lg:px-20">
            <Link
              href="/"
              aria-label={`${site.handle} home`}
              className="text-xs sm:text-sm"
            >
              <span className="text-accent">~/</span>
              {site.handle}
            </Link>
            <Navigation />
          </header>
          <main id="main" className="flex flex-1 px-6 sm:px-12 lg:px-20">
            {children}
          </main>
          <footer className="flex flex-wrap justify-end gap-5 px-6 py-6 text-[10px] text-muted sm:px-12 lg:px-20">
            <a
              href="https://wall.alphacoders.com/big.php?i=956256"
              className="transition-colors hover:text-foreground"
            >
              Artwork by あすてろid ↗
            </a>
          </footer>
        </div>
      </body>
    </html>
  );
}
