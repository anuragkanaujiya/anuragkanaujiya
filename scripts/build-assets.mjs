#!/usr/bin/env node
/**
 * Generates the static SVG sections of the profile README into ./assets.
 * Content is synced from the portfolio (data/personal.ts, experience.ts,
 * projects.ts, skills.ts). Colors are the portfolio tokens (globals.css):
 *   bg #000 · surface #1C1C1E · accent #0080FF · glow #FF3B30 · text #FFF · muted #A1A1A6
 *
 *   node scripts/build-assets.mjs
 */
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("assets");
fs.mkdirSync(OUT, { recursive: true });

const C = {
  bg: "#000000",
  bg2: "#0A0A0B",
  surface: "#1C1C1E",
  surface2: "#2A2A2D",
  accent: "#0080FF",
  accentSoft: "#4DA6FF",
  accentPale: "#8EC8FD",
  glow: "#FF3B30",
  text: "#FFFFFF",
  muted: "#A1A1A6",
  dim: "#8E8E93",
  green: "#30D158",
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const SANS = `-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Inter, Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace`;

function wrap(text, max) {
  const lines = [];
  let cur = "";
  for (const w of text.split(/\s+/)) {
    if ((cur + " " + w).trim().length > max) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}
const lines = (arr, x, y, lh, attrs = "") =>
  arr.map((l, i) => `<text x="${x}" y="${y + i * lh}" ${attrs}>${esc(l)}</text>`).join("\n    ");

const chip = (x, y, label, { fill = "rgba(0,128,255,.12)", stroke = "rgba(77,166,255,.35)", color = C.accentPale } = {}) => {
  const w = Math.round(label.length * 6.9 + 22);
  return {
    w,
    svg: `<g transform="translate(${x} ${y})"><rect width="${w}" height="26" rx="13" fill="${fill}" stroke="${stroke}"/><text class="mono" x="${w / 2}" y="17" font-size="11" text-anchor="middle" fill="${color}">${esc(label)}</text></g>`,
  };
};
function chipRow(x, y, labels, maxW, opts) {
  let cx = x, cy = y, out = "";
  for (const l of labels) {
    const c = chip(cx, cy, l, opts);
    if (cx + c.w > x + maxW) { cx = x; cy += 34; }
    out += chip(cx, cy, l, opts).svg;
    cx += c.w + 8;
  }
  return { svg: out, bottom: cy + 26 };
}

function frame(w, h, id, body, { orb = true, trace = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">${id}</title>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg2}"/><stop offset="1" stop-color="${C.bg}"/></linearGradient>
    <radialGradient id="${id}-glow" cx="90%" cy="0%" r="75%"><stop offset="0" stop-color="${C.accent}" stop-opacity=".38"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-glow2" cx="4%" cy="105%" r="50%"><stop offset="0" stop-color="${C.glow}" stop-opacity=".16"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}-grad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.accentSoft}"/><stop offset="1" stop-color="${C.accent}"/></linearGradient>
  </defs>
  <style>
    .sans { font-family: ${SANS}; }
    .mono { font-family: ${MONO}; }
    .rise { animation: rise .9s cubic-bezier(.2,.8,.2,1) both; }
    @keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    .d1{animation-delay:.15s}.d2{animation-delay:.3s}.d3{animation-delay:.45s}.d4{animation-delay:.6s}.d5{animation-delay:.75s}.d6{animation-delay:.9s}
    .pop { animation: pop .7s cubic-bezier(.34,1.56,.64,1) both; }
    @keyframes pop { from { opacity: 0; transform: translateY(8px) scale(.96); } to { opacity: 1; transform: none; } }
    .trace { stroke-dasharray: 12 88; stroke-dashoffset: 100; animation: trace 7s linear infinite; }
    @keyframes trace { to { stroke-dashoffset: 0; } }
    .draw { stroke-dasharray: 100; stroke-dashoffset: 100; animation: draw 1.6s cubic-bezier(.65,0,.35,1) .6s forwards; }
    @keyframes draw { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .trace { display: none; } .draw { stroke-dashoffset: 0; } }
  </style>
  <rect width="${w}" height="${h}" rx="20" fill="url(#${id}-bg)"/>
  ${orb ? `<rect width="${w}" height="${h}" rx="20" fill="url(#${id}-glow)"/><rect width="${w}" height="${h}" rx="20" fill="url(#${id}-glow2)"/>` : ""}
  <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="19.5" fill="none" stroke="#FFFFFF" stroke-opacity=".1"/>
  ${body}
  ${trace ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="19.5" fill="none" stroke="${C.accentSoft}" stroke-width="1.6" stroke-linecap="round" pathLength="100" class="trace"/>` : ""}
</svg>
`;
}

const b64 = (f) => fs.readFileSync(path.join(OUT, f)).toString("base64");
const duotone = (id, rgb) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0 ${rgb[0]}"/><feFuncG type="table" tableValues="0 ${rgb[1]}"/><feFuncB type="table" tableValues="0 ${rgb[2]}"/></feComponentTransfer></filter>`;
const write = (name, svg) => {
  fs.writeFileSync(path.join(OUT, name), svg, "utf8");
  console.log("wrote assets/" + name);
};

/* ------------------------------- HERO ------------------------------- */
{
  const PHOTO = fs.readFileSync(path.join(OUT, "anurag.jpg")).toString("base64");
  const roles = ["Software Engineer · Siharilabs", "Next.js & React Architect", "Real-Time & AI Systems"];
  const cycle = roles.length * 3;
  const roleSvg = roles
    .map((r, i) => {
      const a = (i / roles.length) * 100, b = ((i + 0.08) / roles.length) * 100, c = ((i + 0.9) / roles.length) * 100, d = ((i + 1) / roles.length) * 100;
      return `<style>.r${i}{opacity:0;animation:r${i} ${cycle}s infinite}@keyframes r${i}{0%,${a.toFixed(1)}%{opacity:0;transform:translateY(8px)}${b.toFixed(1)}%,${c.toFixed(1)}%{opacity:1;transform:none}${d.toFixed(1)}%,100%{opacity:0;transform:translateY(-8px)}}</style><text class="sans r${i}" x="64" y="168" font-size="26" font-weight="500" fill="${C.accentSoft}">${esc(r)}</text>`;
    })
    .join("\n  ");
  const body = `
  <g transform="translate(0 20)">
  <g class="rise">
    <text class="mono" x="64" y="72" font-size="12" letter-spacing="3" fill="${C.dim}">PORTFOLIO · GITHUB · 2026</text>
    <text class="sans" x="62" y="132" font-size="58" font-weight="700" letter-spacing="-1.5" fill="${C.text}">Anurag <tspan fill="url(#hero-grad)">Kanaujiya</tspan></text>
  </g>
  ${roleSvg}
  <text class="sans" x="64" y="212" font-size="16" fill="${C.muted}">Building scalable, high-performance web applications.</text>
  <text class="sans" x="64" y="236" font-size="16" fill="${C.muted}">Next.js · React · GSAP · Node.js · PostgreSQL</text>
  <g transform="translate(64 272)">
    <rect width="176" height="34" rx="17" fill="rgba(48,209,88,.1)" stroke="rgba(48,209,88,.4)"/>
    <circle cx="20" cy="17" r="4" fill="${C.green}"><animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/></circle>
    <text class="mono" x="34" y="21" font-size="11.5" fill="${C.green}">Available for work</text>
  </g>
  <g transform="translate(256 272)">
    <rect width="170" height="34" rx="17" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.12)"/>
    <text class="mono" x="85" y="21" font-size="11.5" text-anchor="middle" fill="${C.muted}">Jhansi, UP · India</text>
  </g>
  </g>
  <g clip-path="url(#hero-clip)">
    <image href="data:image/jpeg;base64,${PHOTO}" x="700" y="-6" width="500" height="625" preserveAspectRatio="xMidYMin slice" mask="url(#hero-fade)"/>
    <rect x="0" y="300" width="1200" height="80" fill="url(#hero-bottom)"/>
  </g>`;
const defsExtra = `<defs><clipPath id="hero-clip"><rect width="1200" height="380" rx="20"/></clipPath><linearGradient id="hero-mf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".38" stop-color="#fff"/></linearGradient><mask id="hero-fade" maskUnits="userSpaceOnUse" x="700" y="-6" width="500" height="625"><rect x="700" y="-6" width="500" height="625" fill="url(#hero-mf)"/></mask><linearGradient id="hero-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient></defs>`;
  write("hero.svg", frame(1200, 380, "hero", defsExtra + body));
}

/* ----------------------------- TITLES ------------------------------- */
const titles = [
  ["title-about", "01", "ABOUT", "Hello, I'm", "Anurag."],
  ["title-experience", "02", "EXPERIENCE", "Shipping in", "production."],
  ["title-work", "03", "SELECTED WORK", "Products,", "not tutorials."],
  ["title-toolkit", "04", "TOOLKIT", "The tools I", "reach for."],
  ["title-commits", "05", "COMMIT LOG", "Proof of work,", "daily."],
  ["title-connect", "06", "CONNECT", "Let's build", "something fast."],
];
for (const [name, n, label, a, b] of titles) {
  const body = `
  <text class="mono" x="4" y="30" font-size="12" letter-spacing="3" fill="${C.accentSoft}">${n} · ${label}</text>
  <text class="sans" x="2" y="72" font-size="36" font-weight="700" letter-spacing="-1" fill="${C.text}">${esc(a)} <tspan fill="url(#${name}-grad)">${esc(b)}</tspan></text>
  <rect x="4" y="88" width="44" height="3" rx="1.5" fill="${C.glow}"/>`;
  const svg = frame(1200, 104, name, body, { orb: false }).replace(/<rect width="1200" height="104" rx="20" fill="url\(#[^)]+-bg\)"\/>/, "").replace(/<rect x="\.5"[^>]*\/>/, "");
  write(name + ".svg", svg);
}

/* ------------------------------ ABOUT ------------------------------- */
{
  const bio = wrap(
    "Full Stack Developer building scalable, high-performance web apps with Next.js, React, GSAP, Tailwind and Node.js. I ship production features end to end: responsive UI, real-time communication, REST APIs and database work, with a strong focus on clean architecture and smooth, animated experiences.",
    88
  );
  const stats = [
    ["7", "projects shipped", "live on the web"],
    ["Apr '26", "full-time", "converted from intern"],
    ["3,593", "contributions", "in the last year"],
  ];
  const statSvg = stats
    .map(([v, l, s2], i) => `<g transform="translate(${310 + i * 168} 214)">
    <rect width="156" height="116" rx="16" fill="${C.surface}" stroke="#FFF" stroke-opacity=".08"/>
    <text class="sans" x="18" y="52" font-size="30" font-weight="700" letter-spacing="-.5" fill="${C.text}">${v}</text>
    <text class="mono" x="18" y="76" font-size="10.5" letter-spacing="1" fill="${C.accentSoft}">${l.toUpperCase()}</text>
    <text class="sans" x="18" y="96" font-size="11.5" fill="${C.dim}">${s2}</text>
  </g>`)
    .join("\n  ");
  const facts = [
    ["ROLE", "Software Engineer @ Siharilabs"],
    ["EDUCATION", "B.C.A. · S.R. College · 2023 – 2026"],
    ["BASED IN", "Jhansi, Uttar Pradesh"],
    ["EXPLORING", "AI agents · real-time · 3D web"],
  ]
    .map(([k, v], i) => `<g transform="translate(0 ${i * 44})"><text class="mono" font-size="10.5" letter-spacing="2" fill="${C.accentSoft}">${k}</text><text class="sans" y="20" font-size="14.5" fill="${C.text}">${esc(v)}</text></g>`)
    .join("\n    ");
  const body = `
  <defs><clipPath id="about-face"><circle cx="150" cy="190" r="92"/></clipPath></defs>
  <circle cx="150" cy="190" r="118" fill="none" stroke="${C.accent}" stroke-opacity=".35" stroke-dasharray="3 9"><animateTransform attributeName="transform" type="rotate" from="0 150 190" to="360 150 190" dur="40s" repeatCount="indefinite"/></circle>
  <circle cx="150" cy="190" r="98" fill="${C.surface}" stroke="${C.accent}" stroke-opacity=".6" stroke-width="2"/>
  <image href="data:image/jpeg;base64,${b64("anurag-face.jpg")}" x="52" y="92" width="196" height="196" clip-path="url(#about-face)" preserveAspectRatio="xMidYMid slice"/>
  <g transform="translate(150 190)"><circle cx="118" r="7" fill="${C.glow}"/><animateTransform attributeName="transform" type="rotate" from="0 150 190" to="360 150 190" dur="16s" repeatCount="indefinite"/></g>
  <g class="rise">${lines(bio, 310, 82, 27, `class="sans" font-size="16" fill="${C.muted}"`)}</g>
  ${statSvg}
  <g transform="translate(830 214)">
    ${facts}
  </g>`;
  write("about.svg", frame(1200, 396, "about", body));
}

/* ---------------------------- EXPERIENCE ---------------------------- */
{
  const jobs = [
    {
      role: "Software Engineer",
      meta: "Full-Time · Apr 2026 – Present",
      now: true,
      pts: [
        "Maintain and ship production features on the Chatverce platform (Next.js, Tailwind)",
        "Integrate Meta WhatsApp Business API workflows, messaging and webhooks",
        "Work on Python services and PostgreSQL operations; diagnose and fix production issues",
      ],
      tech: ["Next.js", "TypeScript", "Python", "PostgreSQL", "WhatsApp API"],
    },
    {
      role: "Full Stack Developer Intern",
      meta: "Internship · Jan 2026 – Apr 2026",
      now: false,
      pts: [
        "Rebuilt the Chatverce frontend with Next.js and Tailwind for UI consistency and speed",
        "Added React Query server-state caching and efficient data fetching",
        "Built responsive components and integrated backend APIs",
      ],
      tech: ["Next.js", "Tailwind CSS", "React Query", "REST APIs"],
    },
  ];
  const col = (j, i) => {
    const x = 40 + i * 570;
    let y = 106;
    const pts = j.pts
      .map((p) => {
        const ls = wrap(p, 62);
        const out = `<circle cx="${x + 22}" cy="${y - 4}" r="2.5" fill="${j.now ? C.glow : C.accentSoft}"/>${lines(ls, x + 36, y, 19, `class="sans" font-size="13.5" fill="${C.muted}"`)}`;
        y += ls.length * 19 + 8;
        return out;
      })
      .join("\n    ");
    const chips = chipRow(x + 22, 252, j.tech, 500).svg;
    return `<g>
    <rect x="${x}" y="28" width="550" height="298" rx="18" fill="${C.surface}" fill-opacity=".6" stroke="${j.now ? "rgba(0,128,255,.5)" : "rgba(255,255,255,.08)"}"/>
    <text class="mono" x="${x + 22}" y="58" font-size="10.5" letter-spacing="1.8" fill="${j.now ? C.accentSoft : C.dim}">${esc(j.meta.toUpperCase())}</text>
    ${j.now ? `<g transform="translate(${x + 478} 44)"><circle cx="6" cy="9" r="4" fill="${C.green}"><animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/></circle><text class="mono" x="16" y="13" font-size="10.5" fill="${C.green}">NOW</text></g>` : ""}
    <text class="sans" x="${x + 22}" y="88" font-size="22" font-weight="700" letter-spacing="-.4" fill="${C.text}">${esc(j.role)}</text>
    ${pts}
    ${chips}
  </g>`;
  };
  const body = `
  <text class="sans" x="40" y="22" font-size="1" fill="transparent">.</text>
  ${jobs.map(col).join("\n  ")}
  <text class="mono" x="40" y="350" font-size="11" fill="${C.dim}">Siharilabs Private Limited · Chatverce platform · Next.js, WhatsApp Business API, PostgreSQL</text>`;
  write("experience.svg", frame(1200, 372, "experience", body));
}

/* ------------------------------ PROJECTS ---------------------------- */
const projects = [
  ["Chatverce Platform", "FULL STACK · PRODUCTION CRM", "Production CRM and automation platform at Siharilabs. Rebuilt the frontend with real-time WebSocket data and React Query caching.", ["Next.js", "TypeScript", "React Query", "WhatsApp API"], "Jan 2026 – Present", "https://chatverce.com", true],
  ["Acadma — Learning Platform", "FULL STACK · LMS", "Production LMS with course management, video streaming and payments. Next.js dashboard on a Node, Express and Prisma backend.", ["Next.js", "Node.js", "Prisma", "PostgreSQL"], "2026", "https://acadma.com", true],
  ["SihariLabs Studio", "FRONTEND · AGENCY SITE", "Official website of the SihariLabs software studio with GSAP-driven interactions and a responsive, animation-first UI.", ["Next.js", "GSAP", "Tailwind", "TypeScript"], "2026", "https://siharilabs.com", true],
  ["AK Atelier", "CREATIVE DEV · 3D WEB", "Creative dev studio with GSAP + Lenis scroll physics and immersive Three.js 3D visual experiences.", ["Next.js", "GSAP", "Lenis", "Three.js"], "Oct 2026 – Present", "https://ak-atelier-topaz.vercel.app/", true],
  ["Intellix-AI", "FULL STACK · AI + WEBSOCKETS", "Real-time AI chat platform with low-latency Socket.io messaging, Redis caching and OAuth email notifications.", ["Next.js", "Socket.io", "MongoDB", "Redis"], "Apr 2026", "https://intellix-ai-orcin.vercel.app/", true],
  ["Foodii Delivery", "FULL STACK · WEB APP", "Food delivery app with dynamic listings, cart workflows and backend APIs for food items, users and orders.", ["Next.js", "Node.js", "MongoDB", "Tailwind"], "Nov 2025 – Jan 2026", "https://foodii-app.vercel.app", false],
  ["K72 Website Clone", "FRONTEND · ANIMATION", "Recreation of the award-winning K72 site with advanced GSAP scroll and hover animations across devices.", ["React", "GSAP", "Tailwind"], "Nov – Dec 2025", "https://k72-clone.vercel.app", false],
];
projects.forEach(([title, cat, desc, tech, date, url, featured], i) => {
  const id = `project-${i + 1}`;
  const ds = wrap(desc, 62);
  const chips = chipRow(28, 150, tech, 534).svg;
  const body = `
  <rect x="28" y="0" width="${featured ? 64 : 40}" height="3" rx="1.5" fill="${featured ? C.glow : C.accent}"/>
  <g class="rise d1"><text class="mono" x="28" y="38" font-size="10.5" letter-spacing="2" fill="${C.accentSoft}">${esc(cat)}</text>
  <text class="sans" x="28" y="68" font-size="22" font-weight="700" letter-spacing="-.4" fill="${C.text}">${esc(title)}</text></g>
  <g class="rise d2">${lines(ds, 28, 94, 19, `class="sans" font-size="13" fill="${C.muted}"`)}</g>
  <g class="pop d3">${chips}</g>
  <text class="mono" x="28" y="212" font-size="10.5" fill="${C.dim}">${esc(date)}</text>
  <text class="mono" x="562" y="212" font-size="10.5" text-anchor="end" fill="${C.accentSoft}">${esc(url.replace(/^https?:\/\//, "").replace(/\/$/, ""))} ↗</text>`;
  write(`${id}.svg`, frame(590, 232, id, body, { trace: true }));
});
// 8th card: more on portfolio
write(
  "project-more.svg",
  frame(590, 232, "project-more", `
  <rect x="28" y="0" width="40" height="3" rx="1.5" fill="${C.accent}"/>
  <text class="mono" x="28" y="38" font-size="10.5" letter-spacing="2" fill="${C.accentSoft}">PORTFOLIO</text>
  <text class="sans" x="28" y="76" font-size="26" font-weight="700" letter-spacing="-.5" fill="${C.text}">See the full</text>
  <text class="sans" x="28" y="108" font-size="26" font-weight="700" letter-spacing="-.5" fill="url(#project-more-grad)">case studies →</text>
  <text class="sans" x="28" y="146" font-size="13" fill="${C.muted}">Screenshots, stack breakdowns and highlights for every project.</text>
  <text class="mono" x="28" y="212" font-size="10.5" fill="${C.accentSoft}">portfolio-chi-navy-36.vercel.app ↗</text>
  <g transform="translate(500 120)"><circle r="42" fill="none" stroke="${C.accent}" stroke-opacity=".4" stroke-dasharray="3 7"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="20s" repeatCount="indefinite"/></circle><circle r="26" fill="${C.surface}" stroke="${C.accent}" stroke-opacity=".6"/><text class="mono" y="5" font-size="14" font-weight="600" text-anchor="middle" fill="${C.text}">AK</text></g>`)
);

/* ------------------------------- STACK ------------------------------ */
{
  const groups = [
    ["LANGUAGES", ["TypeScript", "JavaScript", "Python (basic)", "HTML5", "CSS3"]],
    ["FRONTEND", ["Next.js", "React", "Tailwind CSS", "GSAP", "Framer Motion", "Lenis", "Three.js", "React Query"]],
    ["BACKEND", ["Node.js", "Express", "REST APIs", "Socket.io", "JWT Auth", "Prisma"]],
    ["DATABASES", ["PostgreSQL", "MongoDB", "Redis"]],
    ["INTEGRATIONS", ["WhatsApp Business API", "Webhooks", "OAuth 2.0", "Nodemailer"]],
    ["TOOLS & INFRA", ["Git", "GitHub", "Postman", "Vercel", "Render", "Linux", "Figma"]],
    ["AI-ASSISTED DEV", ["Claude", "Antigravity", "GitHub Copilot", "v0.dev"]],
  ];
  let y = 40;
  const rows = groups
    .map(([k, items], gi) => {
      const accent = gi === 1 || gi === 6;
      const r = chipRow(210, y - 17, items, 930, accent ? undefined : { fill: "rgba(255,255,255,.05)", stroke: "rgba(255,255,255,.14)", color: C.text });
      const out = `<text class="mono" x="40" y="${y}" font-size="11" letter-spacing="2" fill="${accent ? C.accentSoft : C.dim}">${esc(k)}</text>${r.svg}`;
      y = Math.max(r.bottom, y + 9) + 22;
      return out;
    })
    .join("\n  ");
  write("stack.svg", frame(1200, y + 4, "stack", rows));
}

/* ------------------------------ CONNECT ----------------------------- */
write(
  "connect.svg",
  frame(1200, 240, "connect", `
  <text class="mono" x="56" y="74" font-size="12" letter-spacing="3" fill="${C.accentSoft}">OPEN TO COLLABS · OPEN SOURCE · FEEDBACK</text>
  <text class="sans" x="54" y="130" font-size="42" font-weight="700" letter-spacing="-1.2" fill="${C.text}">Got something <tspan fill="url(#connect-grad)">worth building?</tspan></text>
  <text class="sans" x="56" y="170" font-size="16" fill="${C.muted}">Reach out through any of the links below. I reply fast.</text>
  <defs>${duotone("duo-blue", [0.25, 0.62, 1])}<clipPath id="connect-clip"><rect width="1200" height="240" rx="20"/></clipPath><linearGradient id="connect-mf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".45" stop-color="#fff"/></linearGradient><mask id="connect-fade" maskUnits="userSpaceOnUse" x="760" y="0" width="440" height="240"><rect x="760" y="0" width="440" height="240" fill="url(#connect-mf)"/></mask></defs>
  <g clip-path="url(#connect-clip)"><image href="data:image/jpeg;base64,${b64("anurag-face.jpg")}" x="790" y="-30" width="410" height="410" filter="url(#duo-blue)" opacity=".95" mask="url(#connect-fade)"/></g>`)
);

/* --------------------------- PROFILE CARD --------------------------- */
{
  let total = "3,593", active = "0";
  try {
    const d = JSON.parse(fs.readFileSync("data/contributions.json", "utf8"));
    total = d.days.reduce((n, x) => n + x.count, 0).toLocaleString("en-US");
    active = String(d.days.filter((x) => x.count > 0).length);
  } catch {}
  const items = [[total, "CONTRIBUTIONS"], [active, "ACTIVE DAYS"], ["7", "PROJECTS"], ["2026", "SIHARILABS"]];
  const body = `
  <defs>
    <clipPath id="card-clip"><rect x="24" y="24" width="400" height="212" rx="14"/></clipPath>
    <linearGradient id="card-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.accent}" stop-opacity="0"/><stop offset=".85" stop-color="${C.accentSoft}" stop-opacity=".35"/><stop offset="1" stop-color="${C.accentPale}" stop-opacity=".9"/></linearGradient>
  </defs>
  <g class="rise">
    <image href="data:image/jpeg;base64,${b64("anurag-detail.jpg")}" x="24" y="24" width="400" height="212" preserveAspectRatio="xMidYMid slice" clip-path="url(#card-clip)"/>
    <g clip-path="url(#card-clip)"><rect x="24" y="-60" width="400" height="60" fill="url(#card-scan)"><animateTransform attributeName="transform" type="translate" values="0 24;0 296;0 296" keyTimes="0;.55;1" dur="5s" repeatCount="indefinite"/></rect></g>
    <rect x="24" y="24" width="400" height="212" rx="14" fill="none" stroke="${C.accent}" stroke-opacity=".6"/>
  </g>
  <g class="rise d1"><circle cx="468" cy="53" r="4" fill="${C.green}"><animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/></circle>
  <text class="mono" x="482" y="58" font-size="11" letter-spacing="3" fill="${C.accentSoft}">BUILDER ID · ANURAG KANAUJIYA</text></g>
  <g class="rise d2"><text class="sans" x="458" y="104" font-size="34" font-weight="700" letter-spacing="-1" fill="${C.text}">Software Engineer, <tspan fill="url(#card-grad)">Siharilabs</tspan></text></g>
  <path d="M460 116 H700" stroke="${C.glow}" stroke-width="3" stroke-linecap="round" pathLength="100" class="draw"/>
  <g class="rise d3"><text class="sans" x="460" y="144" font-size="15" fill="${C.muted}">Public dashboard · snapshot ${new Date().toISOString().slice(0, 10)}</text></g>
  ${items.map(([v, l], i) => `<g transform="translate(${460 + i * 170} 186)"><g class="pop d${i + 3}"><text class="sans" font-size="30" font-weight="700" letter-spacing="-.5" fill="${C.text}">${v}</text><text class="mono" y="22" font-size="10" letter-spacing="1.6" fill="${C.dim}">${l}</text></g></g>`).join("")}`;
  write("profile-card.svg", frame(1200, 260, "card", body, { trace: true }));
}

/* ------------------------------ FOOTER ------------------------------ */
write(
  "footer.svg",
  frame(1200, 210, "footer", `
  <defs><clipPath id="foot-face"><circle cx="600" cy="62" r="34"/></clipPath></defs>
  <circle cx="600" cy="62" r="40" fill="none" stroke="${C.accent}" stroke-opacity=".6" stroke-width="2"/>
  <image href="data:image/jpeg;base64,${b64("anurag-face.jpg")}" x="566" y="28" width="68" height="68" clip-path="url(#foot-face)"/>
  <text class="sans" x="600" y="140" font-size="30" font-weight="700" letter-spacing="-.8" text-anchor="middle" fill="${C.text}">Anurag <tspan fill="url(#footer-grad)">Kanaujiya</tspan></text>
  <text class="mono" x="600" y="168" font-size="12" letter-spacing="2" text-anchor="middle" fill="${C.dim}">FAST · ANIMATED · PRODUCTION-GRADE</text>
  <rect x="570" y="184" width="60" height="3" rx="1.5" fill="${C.glow}"/>`)
);
