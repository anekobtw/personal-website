import { extractExperience } from "./linkedin-experience";

// Serialized into the bookmarklet. No imports or server-only helpers in this function.
async function syncFromLinkedIn(extract: typeof extractExperience, endpoint: string, profile: string, token: string) {
  const expected = new URL(profile);
  if (location.origin !== expected.origin || location.pathname !== `${expected.pathname.replace(/\/$/, "")}/details/experience/`) {
    alert(`Open ${profile.replace(/\/$/, "")}/details/experience/ first, then click the bookmarklet.`);
    return;
  }
  const popup = window.open("", "_blank");
  if (!popup) {
    alert("Allow popups for LinkedIn, then click the bookmarklet again.");
    return;
  }
  popup.opener = null;
  popup.document.title = "Syncing LinkedIn experience";
  popup.document.body.textContent = "Loading all experience and expanding descriptions. Keep the LinkedIn tab open…";
  const pause = (milliseconds: number) => {
    const { promise, resolve } = Promise.withResolvers<void>();
    setTimeout(resolve, milliseconds);
    return promise;
  };
  try {
    const main = document.querySelector('main [componentkey$="ExperienceDetailsSection"]') || document.querySelector("main");
    if (!main) throw new Error("LinkedIn experience has not loaded yet. Wait for your roles to appear.");
    const entries = '[componentkey^="entity-collection-item-"], .pvs-list__paged-list > li, .pvs-list > li';
    let stable = 0;
    for (let pass = 0; ; pass++) {
      if (pass === 60) throw new Error("Experience did not finish loading; refusing to save an incomplete list.");
      const count = main.querySelectorAll(entries).length;
      window.scrollTo(0, document.body.scrollHeight);
      const more = Array.from(main.querySelectorAll<HTMLButtonElement>("button"))
        .find((button) => button.getClientRects().length && /show more (results|experiences)/i.test(button.innerText));
      more?.click();
      await pause(1200);
      stable = !more && main.querySelectorAll(entries).length === count ? stable + 1 : 0;
      if (stable >= 3) break;
    }
    for (const button of main.querySelectorAll<HTMLElement>('.inline-show-more-text__button, [data-testid="expandable-text-box"] button, [data-testid="expandable-text-box"] [role="button"]')) {
      if (button.getClientRects().length && /^[\s….]*(?:see\s+)?more\s*$/i.test(button.innerText)) button.click();
    }
    for (const item of main.querySelectorAll(entries)) {
      item.scrollIntoView({ block: "center" });
      await pause(150);
    }
    await pause(500);
    const payload = JSON.stringify({ token, profile, experience: extract() });
    if (payload.length > 1_000_000) throw new Error("Experience exceeds the local transfer limit.");
    if (popup.closed) throw new Error("The sync window was closed. Click the bookmarklet to retry.");
    // Navigation avoids LinkedIn's connect-src CSP and cross-origin localhost fetch restrictions.
    // Fragments are not sent in HTTP requests; the receiver removes it from history immediately.
    popup.location.replace(`${endpoint}/receive#${encodeURIComponent(payload)}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!popup.closed) popup.close();
    alert(`LinkedIn sync failed: ${message}\nExisting experience.json was not changed.`);
  }
}

export function experienceBookmarklet(endpoint: string, profile: string, token: string): string {
  return `javascript:void(${encodeURIComponent(`(${syncFromLinkedIn.toString()})(${extractExperience.toString()},${JSON.stringify(endpoint)},${JSON.stringify(profile)},${JSON.stringify(token)})`)})`;
}
