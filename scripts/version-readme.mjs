#!/usr/bin/env node
/**
 * Pins every README image to the commit that last changed it:
 *   https://raw.githubusercontent.com/<owner>/<repo>/<sha>/assets/<file>.svg
 * A commit-pinned URL is immutable, so GitHub's CDN can never serve a stale copy
 * (the plain `main` URL, even with ?v=, can lag behind by minutes).
 * The snake, stats, languages and ID card are skipped: the workflow refreshes them daily, so they must follow `main`.
 *
 * Run AFTER committing the assets (the SHA must exist), then commit the README:
 *   node scripts/version-readme.mjs
 */
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const OWNER_REPO = "anuragkanaujiya/anuragkanaujiya";
const README = "README.md";
let md = fs.readFileSync(README, "utf8");
const re = /(?:\.\/assets\/|https:\/\/raw\.githubusercontent\.com\/anuragkanaujiya\/anuragkanaujiya\/[0-9a-f]{40}\/assets\/)([\w-]+\.svg)(?:\?v=[0-9a-f]+)?/g;
const dirty = execFileSync("git", ["status", "--porcelain", "--", "assets"], { encoding: "utf8" }).trim();
if (dirty) console.warn("Warning: assets have uncommitted changes; commit them first so the pinned SHA contains them.");
let n = 0;
md = md.replace(re, (m, file) => {
  if (/^(contribution-snake|stats|langs|id-card)/.test(file)) return `./assets/${file}`;
  const p = `assets/${file}`;
  if (!fs.existsSync(p)) return m;
  const sha = execFileSync("git", ["log", "-n1", "--format=%H", "--", p], { encoding: "utf8" }).trim();
  if (!sha) return m;
  n++;
  return `https://raw.githubusercontent.com/${OWNER_REPO}/${sha}/assets/${file}`;
});
fs.writeFileSync(README, md);
console.log(`Pinned ${n} asset references in ${README}`);
