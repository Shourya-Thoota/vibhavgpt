// Guards the identity values VibhavGPT ships under: the app identifiers, the support
// address, the sender lines and the copyright notice. Fails if any of them drift.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, path), "utf8");

test("the app ids are VibhavGPT's own", () => {
  assert.match(read("mobile-capacitor/capacitor.config.json"), /"appId": "com\.vibhavgpt\.app"/);
  assert.match(read("mobile-capacitor-direct/capacitor.config.json"), /"appId": "com\.vibhavgpt\.app\.direct"/);
  assert.match(read("desktop/package.json"), /"appId": "com\.vibhavgpt\.app\.desktop"/);
  for (const dir of ["mobile-capacitor", "mobile-capacitor-direct"]) {
    const gradle = read(`${dir}/android/app/build.gradle`);
    assert.match(gradle, /namespace = "com\.vibhavgpt\.app/, dir);
    assert.match(gradle, /applicationId "com\.vibhavgpt\.app/, dir);
  }
});

test("the contact, sender and copyright values are VibhavGPT's", () => {
  assert.match(read("SECURITY.md"), /security@vibhavgpt\.com/);
  assert.match(read("src/config.js"), /"VibhavGPT Support <support@vibhavgpt\.com>"/);
  assert.equal(read("LICENSE").split("\n")[0], "Copyright © 2026 VibhavGPT");
  assert.match(read("src/email/service.js"), /"VibhavGPT", "© 2026 VibhavGPT"/);
  assert.doesNotMatch(read("src/email/service.js"), /Campbell|14228/, "no postal address until the owner supplies one");
  assert.doesNotMatch(read("frontend/src/product-knowledge.js") + read("src/email/service.js"), /\bLLC\b|trademark/i);
});

// The former company's name may appear in exactly three places: the 0010 pricing post body and the 0055 rewrite of its support
// address (both applied migrations, kept byte for byte), and the absence check below. Anything else in a tracked file fails.
const FORMER_NAME = /pansophy/i;
const HISTORICAL_LINES = {
  "drizzle/0010_product_pricing_blog.sql": (line) => line.includes("For help, contact [support@"),
  "drizzle/0055_change_support_email.sql": (line) => /'%?support@\w+\.com%?'/.test(line),
  "test/brand-hygiene.test.js": (line) => line.startsWith("const FORMER_NAME = "),
};

test("the former company's name appears nowhere but the historical migration lines", () => {
  const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
    .split("\0").filter(Boolean);
  assert.ok(tracked.length > 500, `listed ${tracked.length} tracked files`);
  const hits = [];
  for (const file of tracked) {
    const full = join(root, file);
    if (!existsSync(full) || !statSync(full).isFile() || statSync(full).size > 8 * 1024 * 1024) continue;
    const allowed = HISTORICAL_LINES[file];
    readFileSync(full, "utf8").split("\n").forEach((line, index) => {
      if (FORMER_NAME.test(line) && !allowed?.(line)) hits.push(`${file}:${index + 1}`);
    });
    if (FORMER_NAME.test(file)) hits.push(`${file} (path)`);
  }
  assert.deepEqual(hits, []);
});
