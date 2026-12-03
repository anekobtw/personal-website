import type { Metadata } from "next";
import { site } from "@/site";

export const metadata: Metadata = { title: `Socials · ${site.handle}` };

export default function Socials() {
  return (
    <section aria-labelledby="socials-title" className="grid w-full gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
      <div>
        <h1 id="socials-title" className="text-4xl tracking-[-0.06em] sm:text-6xl">Socials<span className="text-accent">.</span></h1>
        <p className="mt-7 text-sm leading-7 text-muted">Code, work, and where to find me.</p>
      </div>
      <ul className="divide-y divide-foreground/15">
        {[
          { name: "GitHub", label: `@${site.handle}`, href: site.github },
          { name: "LinkedIn", label: site.name, href: site.linkedin },
        ].map((social) => (
          <li key={social.name}>
            <a href={social.href} className="group flex items-center justify-between gap-6 py-7 transition-colors hover:text-accent">
              <div><h2 className="text-xl">{social.name}</h2><p className="mt-3 text-xs text-muted">{social.label}</p></div>
              <span aria-hidden="true" className="text-xl text-accent motion-safe:transition-[translate] motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
