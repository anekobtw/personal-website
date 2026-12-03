import type { Metadata } from "next";
import Image from "next/image";
import { site } from "@/site";

export const metadata: Metadata = { title: `About · ${site.handle}` };

export default function About() {
  return (
    <section
      aria-labelledby="about-title"
      className="grid w-full gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20"
    >
      <div>
        <div className="flex items-center gap-5">
          <Image
            src="/images/avatar.jpg"
            alt="anekobtw’s white-haired, winged profile artwork"
            width={64}
            height={64}
            className="size-16 shrink-0 rounded-full border border-foreground/20 object-cover"
          />
          <h1
            id="about-title"
            className="text-4xl leading-tight tracking-[-0.06em] sm:text-6xl"
          >
            About me<span className="text-accent">.</span>
          </h1>
        </div>
        <div className="mt-8 max-w-md space-y-5 text-sm leading-8 text-muted">
          <p>
            I’m Elmar Sabitov, a developer at the University of South Florida
            and a Computer Science student.
          </p>
          <p>
            Online, I go by{" "}
            <span className="text-foreground">{site.handle}</span>.
          </p>
        </div>
      </div>
      <div>
        <h2 className="mb-7 text-lg">Experience</h2>
        <ul className="divide-y divide-foreground/10">
          {site.experience.map((position) => (
            <li key={`${position.company}-${position.role}-${position.dates}`} className="flex gap-5 py-6 first:pt-0">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-foreground/10 bg-foreground/5 sm:h-20 sm:w-20"
              >
                {position.logo && (
                  <Image
                    src={position.logo}
                    alt={`${position.company} logo`}
                    width={80}
                    height={80}
                    unoptimized
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
                  <h3 className="text-sm leading-6">{position.role}</h3>
                  {position.dates && (
                    <p className="ml-auto text-right text-[10px] leading-5 text-accent">
                      {position.dates}{position.duration && ` (${position.duration})`}
                    </p>
                  )}
                </div>
                <a
                  href={position.href}
                  className="mt-1 inline-block text-xs leading-6 text-muted transition-colors hover:text-accent"
                >
                  {position.company} ↗
                </a>
                {(position.employmentType || position.location || position.locationType) && (
                  <p className="mt-1 text-xs leading-6 text-muted">
                    {[position.employmentType, position.location, position.locationType].filter(Boolean).join(" · ")}
                  </p>
                )}
                {position.description && (
                  <p className="mt-3 max-w-md whitespace-pre-line text-xs leading-7 text-muted">
                    {position.description}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
