#!/usr/bin/env node
/**
 * Cache-busting for the README. GitHub's image proxy caches by URL, so a
 * changed SVG can keep showing its old version. This stamps every
 * ./assets/*.svg reference with ?v=<content hash>, so the URL changes exactly
 * when the file changes. The contribution snake is skipped: the workflow
 * refreshes it on its own and it must keep a stable URL.
 *
 *   node scripts/version-readme.mjs
 */
import fs from "node:fs";
import crypto from "node:crypto";

const README = "README.md";
let md = fs.readFileSync(README, "utf8");
const seen = new Set();
md = md.replace(/\.\/assets\/([\w-]+\.svg)(\?v=[0-9a-f]+)?/g, (m, file) => {
  if (file.startsWith("contribution-snake")) return `./assets/${file}`;
  const p = `assets/${file}`;
  if (!fs.existsSync(p)) return m;
  seen.add(file);
  const hash = crypto.createHash("sha1").update(fs.readFileSync(p)).digest("hex").slice(0, 8);
  return `./assets/${file}?v=${hash}`;
});
fs.writeFileSync(README, md);
console.log(`Versioned ${seen.size} asset references in ${README}`);
