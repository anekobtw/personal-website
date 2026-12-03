import Link from "next/link";
import { site } from "@/site";

export default function Home() {
  return (
    <section aria-labelledby="intro" className="w-full max-w-4xl">
      <h1 id="intro" className="whitespace-nowrap text-[clamp(1.75rem,9vw,6.5rem)] leading-[1.1] font-medium tracking-[-0.075em]">Elmar Sabitov<span aria-hidden="true" className="editor-cursor ml-[0.08em] inline-block h-[0.85em] w-[0.3em] translate-y-[0.08em] bg-accent" /></h1>
      <div>
        <p className="mt-7 max-w-sm text-sm leading-7 text-muted">Developer at the University of South Florida.<br />Online as <span className="rounded-sm bg-accent/10 px-1.5 py-0.5 font-medium text-accent">{site.handle}</span>.</p>
        <div className="mt-9 flex flex-wrap gap-8 text-xs">
          <Link href="/about" className="group flex items-center gap-3 border-b border-accent/40 pb-2 transition-colors hover:text-accent">About me <span aria-hidden="true" className="motion-safe:transition-[translate] motion-safe:group-hover:translate-x-1">→</span></Link>
          <Link href="/socials" className="group flex items-center gap-3 border-b border-foreground/20 pb-2 text-muted transition-colors hover:text-foreground">Find me online <span aria-hidden="true" className="motion-safe:transition-[translate] motion-safe:group-hover:translate-x-1">→</span></Link>
        </div>
      </div>
    </section>
  );
}
