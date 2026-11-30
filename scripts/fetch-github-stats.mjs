#!/usr/bin/env node
/**
 * Writes data/github-stats.json from PUBLIC GitHub data only (public repos,
 * public PR/issue search), so the numbers are identical locally and in the
 * Actions workflow and nothing private ever appears. Uses GH_TOKEN/GITHUB_TOKEN
 * only to raise the API rate limit.
 *
 *   GH_USERNAME=anuragkanaujiya node scripts/fetch-github-stats.mjs
 */
import { person } from "../profile.config.mjs";
import fs from "node:fs";

const USER = process.env.GH_USERNAME || person.github;
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
const OUT = "data/github-stats.json";
const headers = { "User-Agent": "profile-stats", Accept: "application/vnd.github+json", ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) };
const get = async (url) => {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};

try {
  const user = await get(`https://api.github.com/users/${USER}`);
  const repos = (await get(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`)).filter((r) => !r.fork);
  const langs = {};
  for (const r of repos) {
    const l = await get(`https://api.github.com/repos/${r.full_name}/languages`);
    for (const [k, v] of Object.entries(l)) langs[k] = (langs[k] || 0) + v;
  }
  const count = async (q) => (await get(`https://api.github.com/search/issues?q=${encodeURIComponent(q)}&per_page=1`)).total_count;
  const stats = {
    login: USER,
    fetchedAt: new Date().toISOString(),
    createdAt: user.created_at,
    followers: user.followers,
    publicRepos: repos.length,
    stars: repos.reduce((n, r) => n + r.stargazers_count, 0),
    prs: await count(`author:${USER} type:pr is:public`),
    prsMerged: await count(`author:${USER} type:pr is:merged is:public`),
    issues: await count(`author:${USER} type:issue is:public`),
    languages: Object.entries(langs).sort((a, b) => b[1] - a[1]).map(([name, bytes]) => ({ name, bytes })),
  };
  fs.mkdirSync("data", { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(stats, null, 1) + "\n");
  console.log(`Wrote ${OUT}: ${stats.publicRepos} repos, ${stats.languages.length} languages, ${stats.prs} PRs, ${stats.issues} issues`);
} catch (e) {
  console.warn(`Could not refresh stats (${e.message}); keeping the existing snapshot.`);
}
