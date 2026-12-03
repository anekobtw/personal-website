import { Suspense } from "react";
import { site } from "@/site";
import { Spotify } from "@/components/spotify";
import { Chess, ChessSkeleton } from "@/components/chess";

export default function Home() {
  return (
    <section
      aria-labelledby="intro"
      className="grid w-full gap-12 pb-10 lg:self-center lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:gap-16"
    >
      <div>
        <h1
          id="intro"
          className="whitespace-nowrap text-[clamp(1.75rem,9vw,6.5rem)] leading-[1.1] font-medium tracking-[-0.075em] lg:text-[clamp(2rem,4.5vw,6.5rem)]"
        >
          Elmar Sabitov
          <span
            aria-hidden="true"
            className="editor-cursor ml-[0.08em] inline-block h-[0.85em] w-[0.3em] translate-y-[0.08em] bg-accent"
          />
        </h1>
        <div className="mt-7">
          <p className="max-w-sm text-sm leading-7 text-muted">
            A developer and CS student at USF. I’m passionate about solving
            problems and helping people. I build web apps, game mods, and tools
            for online communities. You might know me as{" "}
            <span className="rounded-sm bg-accent/10 px-1.5 py-0.5 font-medium text-accent">
              {site.handle}
            </span>
            .
          </p>
          <div className="mt-7 grid max-w-sm grid-cols-2 gap-3">
            <a
              href={site.github}
              aria-label="GitHub"
              className="flex items-center gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.03] p-4 text-muted transition-colors hover:border-accent/40 hover:bg-accent/5 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-5 shrink-0">
                <path d="M12 .297a12 12 0 0 0-3.793 23.385c.6.111.82-.261.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.419-1.305.762-1.605-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.323 3.301 1.23a11.52 11.52 0 0 1 6.006 0c2.291-1.553 3.297-1.23 3.297-1.23.655 1.652.243 2.873.119 3.176.77.84 1.235 1.91 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576A12.001 12.001 0 0 0 12 .297Z" />
              </svg>
              <span className="text-xs font-medium text-foreground">GitHub</span>
              <span aria-hidden="true" className="ml-auto text-sm">↗</span>
            </a>
            <a
              href={site.linkedin}
              aria-label="LinkedIn"
              className="flex items-center gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.03] p-4 text-muted transition-colors hover:border-accent/40 hover:bg-accent/5 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-5 shrink-0">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
              </svg>
              <span className="text-xs font-medium text-foreground">LinkedIn</span>
              <span aria-hidden="true" className="ml-auto text-sm">↗</span>
            </a>
          </div>
        </div>
      </div>
      <div
        aria-label="Live updates"
        role="region"
        className="grid w-full max-w-[410px] gap-8 lg:-translate-y-12 lg:justify-self-end"
      >
        <div className="lg:rotate-3">
          <Spotify />
        </div>
        <div className="lg:relative lg:z-10 lg:-mt-12 lg:-translate-x-4 lg:-rotate-2">
          <Suspense fallback={<ChessSkeleton />}>
            <Chess />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
