import type { Metadata } from "next";
import { site } from "@/site";

export const metadata: Metadata = { title: `Code · ${site.handle}` };

export default function Code() {
  return (
    <section aria-labelledby="code-title" className="w-full max-w-xl">
      <h1 id="code-title" className="text-4xl tracking-[-0.06em] sm:text-6xl">Code<span className="text-accent">.</span></h1>
      <a href={`${site.github}?tab=repositories`} className="group mt-10 flex items-start justify-between gap-5 border-y border-foreground/20 py-7 transition-colors hover:border-accent/60">
        <div><h2 className="text-base transition-colors group-hover:text-accent">Repositories</h2><p className="mt-3 text-xs leading-6 text-muted">Public projects and source code on GitHub.</p></div>
        <span aria-hidden="true" className="text-accent motion-safe:transition-[translate] motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1">↗</span>
      </a>
      <div className="mt-10">
        <h2 className="text-sm">This website</h2>
        <p className="mt-4 max-w-md text-xs leading-7 text-muted">Built with Next.js, TypeScript, Tailwind CSS, and Bun. Set in JetBrains Mono.</p>
      </div>
    </section>
  );
}
