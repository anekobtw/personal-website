export type Experience = {
  company: string;
  role: string;
  dates: string;
  duration: string;
  employmentType: string;
  location: string;
  locationType: string;
  logo: string;
  href: string;
  description: string;
};

// Runs inside the signed-in page; keep helpers inside this function.
export function extractExperience(): Experience[] {
  const main = document.querySelector("main");
  if (!main) throw new Error("LinkedIn experience page is not loaded.");
  const sdui = main.querySelector('[componentkey$="ExperienceDetailsSection"]');
  const entrySelector = sdui ? '[componentkey^="entity-collection-item-"]' : ".pvs-list__paged-list > li, .pvs-list > li";
  const candidates = Array.from((sdui || main).querySelectorAll<HTMLElement>(entrySelector));
  const entries = candidates.filter((item) =>
    !candidates.some((parent) => parent !== item && parent.contains(item)),
  );
  const text = (element: Element | null): string => {
    if (!element) return "";
    const copy = element.cloneNode(true) as HTMLElement;
    copy.querySelectorAll(".visually-hidden, button, [role='button']").forEach((node) => node.remove());
    copy.querySelectorAll("br").forEach((node) => node.replaceWith("\n"));
    return (copy.innerText || copy.textContent || "").replace(/\u00a0/g, " ").trim();
  };
  const owned = (item: Element, selector: string) =>
    Array.from(item.querySelectorAll(selector)).filter((node) =>
      node.closest(sdui ? '[componentkey^="entity-collection-item-"]' : "li") === item);
  const headline = (item: Element) => text(owned(item, sdui
    ? 'a[href*="/details/experience/edit/forms/"] p'
    : ".t-bold")[0] ?? null);
  const metadata = (item: Element) => {
    if (sdui) {
      return owned(item, 'a[href*="/details/experience/edit/forms/"] p').slice(1).map(text);
    }
    return owned(item, ".t-14.t-normal")
      .filter((node) => {
        const section = node.closest(".pvs-entity__sub-components");
        return !node.closest(".inline-show-more-text") && (!section || !item.contains(section));
      })
      .map(text).filter(Boolean);
  };
  const datePattern = /\b\d{4}\s*[–—-]\s*(?:Present|(?:[A-Za-z]+\s+)?\d{4})\b/i;
  const result: Experience[] = [];
  for (const item of entries) {
    const title = headline(item);
    if (!title) throw new Error("Cannot read an experience title. LinkedIn's page layout may have changed.");
    const companyLink = Array.from(item.querySelectorAll<HTMLAnchorElement>("a[href]"))
      .find((anchor) => /\/(?:company|school)\//.test(anchor.href));
    const image = companyLink?.querySelector<HTMLImageElement>("img") || item.querySelector<HTMLImageElement>("img");
    const source = image?.currentSrc || image?.getAttribute("src") || "";
    const logo = /^https:\/\//.test(source) ? source : "";
    const href = companyLink?.href || window.location.href;
    const children = sdui ? [] : Array.from(item.querySelectorAll<HTMLElement>("li"))
      .filter((child) => headline(child))
      .filter((child, _, all) => !all.some((parent) => parent !== child && parent.contains(child)));
    const parentMeta = metadata(item);
    const grouped = children.length > 0;

    for (const role of grouped ? children : [item]) {
      const details = metadata(role);
      const dateIndex = details.findIndex((line) => datePattern.test(line));
      // Never silently replace the file with partially understood entries.
      if (dateIndex < 0) throw new Error(`Cannot read dates for ${headline(role)}. LinkedIn layout or language may have changed (use English).`);
      const [dates, ...duration] = details[dateIndex].split(/\s+·\s+/);
      const companyParts = (grouped ? title : details[0] || "").split(/\s+·\s+/);
      const company = companyParts[0];
      if (!company || !headline(role)) throw new Error("Cannot read a LinkedIn role or company.");
      const afterDates = details.slice(dateIndex + 1);
      const locationParts = afterDates.join(" · ").split(/\s+·\s+/);
      const locationType = locationParts.find((part) => /^(Remote|Hybrid|On-site)$/i.test(part)) || "";
      const description = owned(role, sdui ? '[data-testid="expandable-text-box"]' : ".inline-show-more-text")
        .filter((node, _, all) => !all.some((parent) => parent !== node && parent.contains(node)))
        .map(text).filter(Boolean).join("\n\n");
      result.push({
        company,
        role: headline(role),
        dates: dates.trim(),
        duration: duration.join(" · "),
        employmentType: grouped
          ? (dateIndex > 0 ? details[0] : parentMeta.find((line) => /^(Full-time|Part-time|Contract|Internship|Self-employed|Freelance|Apprenticeship|Seasonal)/i.test(line)) || "").split(/\s+·\s+/)[0]
          : companyParts.slice(1).join(" · "),
        location: locationParts.filter((part) => part !== locationType).join(" · "),
        locationType,
        logo,
        href,
        description,
      });
    }
  }
  if (!result.length) throw new Error("No recognizable experience entries found. Wait for your roles to load; LinkedIn's page layout may have changed.");
  return result;
}
