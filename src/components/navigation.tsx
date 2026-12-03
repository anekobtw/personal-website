"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "home" },
  { href: "/about", label: "experience" },
  { href: "/code", label: "code" },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className="flex w-full gap-6 text-xs sm:w-auto sm:gap-9"
    >
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="group relative py-2 text-muted transition-colors hover:text-foreground aria-[current=page]:text-foreground"
        >
          {label}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100 group-aria-[current=page]:scale-x-100 motion-reduce:transition-none"
          />
        </Link>
      ))}
    </nav>
  );
}
