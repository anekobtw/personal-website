import { randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname } from "node:path";
import { experienceBookmarklet } from "./experience-bookmarklet";
import type { Experience } from "./linkedin-experience";

const fields = ["company", "role", "dates", "duration", "employmentType", "location", "locationType", "logo", "href", "description"] as const;

export function createExperienceReceiver(options: {
  output: string;
  profile: string;
  token: string;
  onSaved?: (count: number) => void;
}) {
  let saving = false;
  return createServer(async (request, response) => {
    const address = request.socket.localPort;
    const host = `127.0.0.1:${address}`;
    const endpoint = `http://${host}`;
    const nonce = randomBytes(18).toString("base64");
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Referrer-Policy", "no-referrer");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Content-Security-Policy", `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`);
    if (request.headers.host !== host) {
      response.writeHead(403).end("Invalid host");
      return;
    }
    if (request.method === "GET" && (request.url === "/" || request.url === "/receive")) {
      const bookmarklet = request.url === "/" ? experienceBookmarklet(endpoint, options.profile, options.token)
        .replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;") : "";
      const profile = `${options.profile.replace(/\/$/, "")}/details/experience/?locale=en_US`;
      const content = request.url === "/" ? `
        <h1>LinkedIn experience sync</h1>
        <ol><li>Once: drag <a class="bookmarklet" href="${bookmarklet}">Sync experience</a> to your Firefox bookmarks toolbar (Ctrl+Shift+B).</li>
        <li><a href="${profile}" target="_blank" rel="noreferrer">Open your LinkedIn experience</a> in your signed-in Firefox profile.</li>
        <li>Click <strong>Sync experience</strong> in your bookmarks toolbar while viewing that LinkedIn tab.</li></ol>
        <p>The bookmarklet loads roles and expands descriptions, then saves <code>src/data/experience.json</code>. Keep <code>bun run experience</code> running until it confirms success.</p>
        <p>Later runs: open LinkedIn and click the same bookmark. After updating the sync code or deleting the local sync key, replace the old bookmark with the link above. Refresh this setup page first.</p>
        <p>No cookies or passwords are collected. Only experience fields are sent to this loopback receiver. Logo URLs can expire; rerun to refresh them. Rebuild/redeploy to publish changes.</p>
        <p>If clicking the bookmark does nothing, check that its address starts with <code>javascript:</code> and allow LinkedIn popups. Do not click it on this setup page.</p>` : `
        <h1>Saving LinkedIn experience</h1><p id="status" role="status">Receiving data…</p>
        <script nonce="${nonce}">
        (async () => {
          const status = document.getElementById('status');
          const fragment = location.hash.slice(1);
          history.replaceState(null, '', '/receive');
          try {
            if (!fragment) throw new Error('No experience received. Click the bookmarklet on your LinkedIn experience tab.');
            const payload = JSON.parse(decodeURIComponent(fragment));
            const result = await fetch('/sync', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-Experience-Token': payload.token}, body: JSON.stringify({profile: payload.profile, experience: payload.experience})});
            const reply = await result.json();
            if (!result.ok) throw new Error(reply.error);
            document.title = 'Experience saved';
            status.textContent = 'Saved ' + reply.count + ' roles to src/data/experience.json. You can close this tab. Rebuild/redeploy to publish.';
          } catch (error) {
            document.title = 'Experience sync failed';
            status.textContent = 'Sync failed: ' + error.message + ' Existing JSON was not replaced. Make sure bun run experience is running; if the local sync key changed, reinstall the bookmarklet.';
          }
        })();
        </script>`;
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>LinkedIn experience sync</title><style>:root{color-scheme:light dark}body{font:16px/1.65 system-ui;max-width:760px;margin:60px auto;padding:0 24px}h1{line-height:1.2}li{margin:20px 0}a{color:light-dark(#175ba5,#8dc5ff)}.bookmarklet{display:inline-block;border:1px solid;padding:4px 12px;border-radius:6px}p{opacity:.85}code{font-size:.9em}</style></head><body>${content}</body></html>`);
      return;
    }
    response.setHeader("Content-Type", "application/json");
    if (request.url !== "/sync" || request.method !== "POST") {
      response.writeHead(404).end(JSON.stringify({ error: "Not found" }));
      return;
    }
    const token = request.headers["x-experience-token"];
    if (request.headers.origin !== endpoint || typeof token !== "string" ||
      Buffer.byteLength(token) !== Buffer.byteLength(options.token) ||
      !timingSafeEqual(Buffer.from(token), Buffer.from(options.token))) {
      response.writeHead(403).end(JSON.stringify({ error: "Unauthorized sync request" }));
      return;
    }
    if (request.headers["content-type"] !== "application/json") {
      response.writeHead(415).end(JSON.stringify({ error: "Expected JSON" }));
      return;
    }
    if (saving) {
      response.writeHead(409).end(JSON.stringify({ error: "A sync is already saving; retry shortly" }));
      return;
    }
    saving = true;
    try {
      const chunks: Buffer[] = [];
      let size = 0;
      for await (const chunk of request) {
        size += chunk.length;
        if (size > 2_000_000) {
          response.writeHead(413).end(JSON.stringify({ error: "Experience payload exceeds 2 MB" }));
          return;
        }
        chunks.push(chunk);
      }
      let payload;
      try {
        payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        response.writeHead(400).end(JSON.stringify({ error: "Invalid JSON" }));
        return;
      }
      if (!payload || payload.profile !== options.profile || !Array.isArray(payload.experience) || !payload.experience.length || payload.experience.length > 500) {
        response.writeHead(400).end(JSON.stringify({ error: "Expected nonempty experience for the configured LinkedIn profile" }));
        return;
      }
      const experience: Experience[] = [];
      for (const entry of payload.experience) {
        if (!entry || fields.some((field) => typeof entry[field] !== "string") || !entry.company.trim() || !entry.role.trim() || !entry.dates.trim() ||
          !/^https:\/\/(?:[a-z0-9-]+\.)*linkedin\.com\//i.test(entry.href) ||
          (entry.logo && !/^https:\/\/(?:[a-z0-9-]+\.)*licdn\.com\//i.test(entry.logo))) {
          response.writeHead(400).end(JSON.stringify({ error: "Invalid role fields, dates, company link or LinkedIn logo URL" }));
          return;
        }
        experience.push(Object.fromEntries(fields.map((field) => [field, entry[field]])) as Experience);
      }
      await mkdir(dirname(options.output), { recursive: true });
      await writeFile(`${options.output}.tmp`, `${JSON.stringify(experience, null, 2)}\n`);
      await rename(`${options.output}.tmp`, options.output);
      response.writeHead(200).end(JSON.stringify({ count: experience.length }));
      options.onSaved?.(experience.length);
    } catch (error) {
      console.error("Experience save failed:", error);
      response.writeHead(500).end(JSON.stringify({ error: "Could not save experience.json" }));
    } finally {
      saving = false;
    }
  });
}
