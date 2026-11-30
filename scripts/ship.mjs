#!/usr/bin/env node
/**
 * One command to publish: rebuild everything, commit, pin README images to the
 * new commit, commit again and push.      npm run ship  ["commit message"]
 */
import { execSync } from "node:child_process";
const run = (c) => execSync(c, { stdio: "inherit" });
const msg = process.argv[2] || "Update profile";
run("npm run build");
run("git add -A");
try { run(`git commit -m ${JSON.stringify(msg)}`); } catch { console.log("Nothing new to commit."); }
run("node scripts/version-readme.mjs");
run("git add -A");
try { run(`git commit -m ${JSON.stringify(msg + " (pin README images)")}`); } catch {}
run("git pull --rebase");
run("git push");
