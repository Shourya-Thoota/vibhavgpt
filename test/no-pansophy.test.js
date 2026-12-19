// VibhavGPT is separate from Pansophy LLC (owner decision 2026-12-18). Nothing that ships, displays, emails or is said by the AI may
// name it: the web app and its static pages, the email templates, the AI's prompts and product knowledge, DECANet's pages, the app
// shells, and the legal and contact files. Fails on any mention in those files.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const SHIPPED = [
  "frontend/src", "frontend/public", "frontend/scripts", "frontend/index.html", "frontend/terms.html", "frontend/privacy.html",
  "frontend/guarantee.html", "frontend/dist", "src/email", "src/chat/prompts.js", "src/chat/runtime-context.js",
  "src/voice", "src/config.js", "src/security/provider-names.js", 
  "desktop", "mobile-capacitor", "mobile-capacitor-direct", ".env.example", "SECURITY.md", "LICENSE", "README.md", "frontend/pricing.html",
];
const TEXT = /\.(?:m?js|jsx|tsx?|html?|css|json|xml|md|txt|gradle|java|svg|webmanifest|sh)$|^(?:LICENSE|\.env\.example)$/;
const SKIP = new Set(["node_modules", ".gradle", "build", "dist-desktop"]);

function files(path) {
  const full = join(root, path);
  if (!existsSync(full)) return [];
  if (statSync(full).isFile()) return [full];
  return readdirSync(full, { withFileTypes: true }).flatMap((entry) =>
    SKIP.has(entry.name) ? [] : entry.isDirectory() ? files(join(path, entry.name)) : TEXT.test(entry.name) ? [join(full, entry.name)] : []);
}

test("no shipped file names Pansophy", () => {
  const scanned = SHIPPED.flatMap(files);
  assert.ok(scanned.length > 100, `scanned ${scanned.length} files`);
  const hits = scanned.flatMap((file) => readFileSync(file, "utf8").split("\n")
    .map((line, index) => (/pansophy/i.test(line) ? `${relative(root, file)}:${index + 1}` : null)).filter(Boolean));
  assert.deepEqual(hits, []);
});

test("the contact, sender and copyright values are VibhavGPT's", () => {
  const read = (path) => readFileSync(join(root, path), "utf8");
  assert.match(read("frontend/src/product-knowledge.js"), /support@vibhavgpt\.com/);
  assert.match(read("SECURITY.md"), /security@vibhavgpt\.com/);
  assert.match(read("src/config.js"), /"VibhavGPT Support <support@vibhavgpt\.com>"/);

  assert.equal(read("LICENSE").split("\n")[0], "Copyright (C) 2026 Vibhav Thoota");
  assert.match(read("src/email/service.js"), /"VibhavGPT, 938 Campbell Blvd, 14228", "© 2026 Vibhav Thoota"/);
  assert.doesNotMatch(read("frontend/src/product-knowledge.js") + read("src/email/service.js"), /\bLLC\b|trademark/i);
});
