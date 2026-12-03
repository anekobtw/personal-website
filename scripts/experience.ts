import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { site } from "../src/site";
import { createExperienceReceiver } from "./experience-receiver";

const root = new URL("../", import.meta.url);
const endpoint = "http://127.0.0.1:43821";
const key = new URL(".cache/experience-sync-key", root);

async function sync() {
  await mkdir(new URL(".cache/", root), { recursive: true });
  try {
    await writeFile(key, randomBytes(32).toString("hex"), { mode: 0o600, flag: "wx" });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  const token = (await readFile(key, "utf8")).trim();
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error("Invalid .cache/experience-sync-key. Remove that file and reinstall the bookmarklet.");
  const server = createExperienceReceiver({
    output: fileURLToPath(new URL("src/data/experience.json", root)),
    profile: site.linkedin,
    token,
    onSaved(count) {
      console.log(`Saved ${count} roles to src/data/experience.json. Rebuild/redeploy to publish.`);
      console.log("Logo URLs can expire; rerun to refresh. Press Ctrl+C when finished.");
    },
  });
  server.on("error", (error: NodeJS.ErrnoException) => {
    console.error(error.code === "EADDRINUSE"
      ? `Port 43821 is in use. If bun run experience is already running, use its setup page: ${endpoint}`
      : `Local receiver failed: ${error.message}`);
    process.exitCode = 1;
  });
  server.listen(43821, "127.0.0.1", () => {
    console.log(`Local experience receiver: ${endpoint}`);
    console.log("First run: use the setup tab to drag Sync experience to Firefox's bookmarks toolbar.");
    console.log("Then click that bookmark on your LinkedIn experience tab. Keep this command running.");
    console.log("No separate browser profile, cookie copying or additional login is needed if Firefox is already signed in.");
    const browser = spawn("firefox", [
      "--new-tab", endpoint,
      "--new-tab", `${site.linkedin.replace(/\/$/, "")}/details/experience/?locale=en_US`,
    ], { detached: true, stdio: "ignore" });
    browser.on("error", (error) => {
      console.error(`Could not open Firefox: ${error.message}. Open ${endpoint} manually in your signed-in Firefox.`);
    });
    browser.unref();
  });
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => {
      server.close();
      server.closeIdleConnections();
    });
  }
}

sync().catch((error: Error) => {
  console.error(`Experience sync failed: ${error.message}`);
  process.exitCode = 1;
});
