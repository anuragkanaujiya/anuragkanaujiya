#!/usr/bin/env node
/**
 * Generates README.md from profile.config.mjs (never edit README.md by hand).
 * Image refs are written as ./assets/<file>; `npm run pin` (scripts/version-readme.mjs)
 * then pins them to commit SHAs so GitHub's CDN never serves a stale copy.
 */
import fs from "node:fs";
import * as CFG from "../profile.config.mjs";

const { person, links, hero, sectionTitles, about, jobs, projectCards, toolkit, idCard, connect, footer, resume } = CFG;
const NAME = `${person.firstName} ${person.lastName}`;
const CITY = `${person.city}, ${person.country}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const pic = (name, alt, width = "100%") =>
  `<picture><source media="(prefers-color-scheme: light)" srcset="./assets/${name}-light.svg"><img src="./assets/${name}.svg" width="${width}" alt="${esc(alt)}"/></picture>`;
const title = (key) => { const [n, , a, b] = sectionTitles[key]; return pic(`title-${key}`, `${n} ${sectionTitles[key][1]} — ${a} ${b}`); };

const socials = [
  links.portfolio && ["portfolio", links.portfolio, "Portfolio"],
  links.linkedin && ["linkedin", links.linkedin, "LinkedIn"],
  person.github && ["github", `https://github.com/${person.github}`, "GitHub"],
  links.email && ["email", `mailto:${links.email}`, "Email"],
  links.instagram && ["instagram", links.instagram, "Instagram"],
].filter(Boolean);
const w = Math.floor(95 / socials.length);
const socialRow = `<p align="center">\n${socials.map(([id, url, label]) => `  <a href="${url}">${pic(`social-${id}`, label, `${w}%`)}</a>`).join("\n")}\n</p>`;

const alt = (c) => `${c.title}: ${c.description}`;
const cells = projectCards.map((c, i) => `<td width="50%"><a href="${c.url || links.portfolio}">${pic(`project-${i + 1}`, alt(c))}</a></td>`);
if (links.portfolio) cells.push(`<td width="50%"><a href="${links.portfolio}">${pic("project-11", "See the full case studies on the portfolio.")}</a></td>`);
const rows = [];
for (let i = 0; i < cells.length; i += 2) rows.push(`  <tr>${cells[i]}${cells[i + 1] || ""}</tr>`);

const mdLinkProject = (c) => (c.url ? `[${c.title}](${c.url})` : c.title);
const resumeMd = `<details>
<summary><b>📄 Full resume (click to expand)</b></summary>

<br/>

**${NAME}** · ${person.role} · ${CITY}${links.portfolio ? ` · [Portfolio](${links.portfolio})` : ""}${links.linkedin ? ` · [LinkedIn](${links.linkedin})` : ""}

${resume.summary}

### Experience

${resume.experience.map((e) => `- **${e.title}**${e.when ? ` · *${e.when}*` : ""}\n  ${e.text}`).join("\n")}

### Projects

| Project | What | Stack |
|---|---|---|
${projectCards.map((c) => `| ${mdLinkProject(c)} | ${c.description} | ${c.tech.join(", ")} |`).join("\n")}

### Education

${resume.education.map((e) => `- **${e.title}**, ${e.where} · *${e.when}*`).join("\n")}

### Skills

${resume.skills.map(([k, v]) => `- **${k}:** ${v}`).join("\n")}

</details>`;

const md = `<p align="center">
  ${pic("hero", `${NAME} — ${person.role} at ${person.companyFull}. ${hero.altText} ${person.availableForWork ? "Available for work, " : ""}based in ${CITY}.`)}
</p>

${socialRow}

${title("about")}
${pic("about", `${about.bio} ${about.stats.map(([v, l]) => `${v} ${l}`).join(", ")}.`)}

${title("experience")}
${pic("experience", `Experience: ${jobs.map((j) => `${j.role} at ${j.company}`).join("; ")}.`)}

${title("work")}

<table>
${rows.join("\n")}
</table>

${links.portfolio ? `<p align="center"><sub>Full case studies, screenshots and stack breakdowns on the <a href="${links.portfolio}">portfolio</a>.</sub></p>\n` : ""}
${title("toolkit")}
${pic("stack", `Toolkit as a bento grid: ${toolkit.map((t) => `${t.title} (${t.tools.join(", ")})`).join("; ")}.`)}

${title("commits")}
${pic("contribution-snake", "Animated snake eating my real public GitHub contributions over the past year, with totals, active days, longest streak and busiest day. Refreshed every 12 hours.")}

<p align="center">
  ${pic("stats", "GitHub at a glance: contributions in the last 12 months with a weekly sparkline, active days, streaks, merged pull requests, public repos and issues.", "49%")}
  ${pic("langs", "Top languages across public repositories with their official logos.", "49%")}
</p>

${pic("id-card", `Animated builder ID badge: ${NAME}, ${person.role} at ${person.company}, ${CITY}, with live GitHub contribution stats.`)}

${resumeMd}

${title("connect")}
${pic("connect", connect.altText)}

${socialRow}

${pic("footer", `${NAME} — ${footer.tagline.toLowerCase()}.`)}
`;
fs.writeFileSync("README.md", md);
console.log("wrote README.md");
