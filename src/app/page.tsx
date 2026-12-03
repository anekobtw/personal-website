import Link from "next/link";
import { site } from "@/site";
import { Spotify } from "@/components/spotify";

export default function Home() {
  return (
    <section aria-labelledby="intro" className="w-full pb-10">
      <h1 id="intro" className="whitespace-nowrap text-[clamp(1.75rem,9vw,6.5rem)] leading-[1.1] font-medium tracking-[-0.075em]">Elmar Sabitov<span aria-hidden="true" className="editor-cursor ml-[0.08em] inline-block h-[0.85em] w-[0.3em] translate-y-[0.08em] bg-accent" /></h1>
      <div className="mt-7 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
        <div>
          <p className="max-w-sm text-sm leading-7 text-muted">Developer at the University of South Florida.<br />Online as <span className="rounded-sm bg-accent/10 px-1.5 py-0.5 font-medium text-accent">{site.handle}</span>.</p>
          <div className="mt-9 flex flex-wrap gap-8 text-xs">
            <Link href="/about" className="group flex items-center gap-3 border-b border-accent/40 pb-2 transition-colors hover:text-accent">About me <span aria-hidden="true" className="motion-safe:transition-[translate] motion-safe:group-hover:translate-x-1">→</span></Link>
            <Link href="/socials" className="group flex items-center gap-3 border-b border-foreground/20 pb-2 text-muted transition-colors hover:text-foreground">Find me online <span aria-hidden="true" className="motion-safe:transition-[translate] motion-safe:group-hover:translate-x-1">→</span></Link>
          </div>
        </div>
        <div aria-label="Live updates" role="region" className="grid w-full max-w-[410px] gap-8 lg:justify-self-end">
          <div className="lg:rotate-3">
            <Spotify />
          </div>
        </div>
      </div>
    </section>
  );
}
