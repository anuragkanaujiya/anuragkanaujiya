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

function frame(w, h, id, body, { orb = true, trace = false, r = 20 } = {}) {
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
    .twinkle { animation: twinkle 3.2s ease-in-out infinite; }
    @keyframes twinkle { 0%,100% { opacity: .2; } 50% { opacity: 1; } }
    .photo-in { animation: photo-in 1.8s cubic-bezier(.16,1,.3,1) .2s both; }
    @keyframes photo-in { from { opacity: 0; transform: translateX(36px) scale(1.04); } to { opacity: 1; transform: none; } }
    .ring { stroke-dasharray: 1400; stroke-dashoffset: 1400; animation: ring 2.8s cubic-bezier(.65,0,.35,1) .6s forwards; }
    @keyframes ring { to { stroke-dashoffset: 0; } }
    .write { fill-opacity: 0; stroke-dasharray: 1700; stroke-dashoffset: 1700; animation: write 3.6s cubic-bezier(.65,0,.35,1) .3s forwards; }
    @keyframes write { 0% { stroke-dashoffset: 1700; fill-opacity: 0; } 70% { stroke-dashoffset: 0; fill-opacity: 0; } 100% { stroke-dashoffset: 0; fill-opacity: 1; } }
    .d7{animation-delay:1.05s}
    .draw { stroke-dasharray: 100; stroke-dashoffset: 100; animation: draw 1.6s cubic-bezier(.65,0,.35,1) .6s forwards; }
    @keyframes draw { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .trace { display: none; } .draw, .ring { stroke-dashoffset: 0; } .write { stroke-dashoffset: 0; fill-opacity: 1; } }
  </style>
  <rect width="${w}" height="${h}" rx="${r}" fill="url(#${id}-bg)"/>
  ${orb ? `<rect width="${w}" height="${h}" rx="20" fill="url(#${id}-glow)"/><rect width="${w}" height="${h}" rx="20" fill="url(#${id}-glow2)"/>` : ""}
  <rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r - 0.5}" fill="none" stroke="#FFFFFF" stroke-opacity=".1"/>
  ${body}
  ${trace ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r - 0.5}" fill="none" stroke="${C.accentSoft}" stroke-width="1.6" stroke-linecap="round" pathLength="100" class="trace"/>` : ""}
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
  const PHOTO = b64("anurag.jpg");
  const roles = ["Software Engineer @ Siharilabs", "Next.js & React Architect", "Real-Time & AI Systems"];
  const cycle = roles.length * 3;
  const roleSvg = roles
    .map((r, i) => {
      const a = (i / roles.length) * 100, b2 = ((i + 0.08) / roles.length) * 100, c = ((i + 0.9) / roles.length) * 100, d = ((i + 1) / roles.length) * 100;
      return `<style>.r${i}{opacity:0;animation:r${i} ${cycle}s infinite}@keyframes r${i}{0%,${a.toFixed(1)}%{opacity:0;transform:translateY(8px)}${b2.toFixed(1)}%,${c.toFixed(1)}%{opacity:1;transform:none}${d.toFixed(1)}%,100%{opacity:0;transform:translateY(-8px)}}</style><text class="mono r${i}" x="66" y="304" font-size="15" letter-spacing="1.5" fill="${C.accentSoft}">→ ${esc(r.toUpperCase())}</text>`;
    })
    .join("\n  ");
  const ticker = ["NEXT.JS", "REACT", "TYPESCRIPT", "TAILWIND", "GSAP", "FRAMER MOTION", "NODE.JS", "EXPRESS", "POSTGRESQL", "MONGODB", "REDIS", "SOCKET.IO", "THREE.JS", "WHATSAPP API"];
  const tw = ticker.map((t) => t.length * 10.5 + 56);
  const total = tw.reduce((a, b2) => a + b2, 0);
  let tx = 0;
  const items = ticker.map((t, i) => { const out = `<text class="mono" x="${tx}" y="0" font-size="13" letter-spacing="2.5" fill="${i % 3 === 0 ? C.accentSoft : C.dim}">${t}</text><circle cx="${tx + t.length * 10.5 + 28}" cy="-4" r="2.5" fill="${C.glow}"/>`; tx += tw[i]; return out; }).join("");
  const float = (x, y, label, sub, delay, dur) => `<g transform="translate(${x} ${y})"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -9;0 0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1"/><rect width="${sub ? 168 : 120}" height="${sub ? 54 : 38}" rx="${sub ? 14 : 19}" fill="rgba(20,20,24,.72)" stroke="rgba(255,255,255,.16)"/><text class="mono" x="${sub ? 16 : 60}" y="${sub ? 24 : 24}" font-size="${sub ? 10 : 12}" letter-spacing="${sub ? 1.6 : 0}" ${sub ? "" : 'text-anchor="middle"'} fill="${sub ? C.accentSoft : C.text}">${esc(label)}</text>${sub ? `<text class="sans" x="16" y="43" font-size="14" font-weight="600" fill="${C.text}">${esc(sub)}</text>` : ""}</g></g>`;
  const body = `
  <defs>
    <clipPath id="hero-clip"><rect width="1200" height="460" rx="20"/></clipPath>
    <pattern id="hero-grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="#fff" stroke-opacity=".045"/></pattern>
    <linearGradient id="hero-gridfade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#fff" stop-opacity=".15"/></linearGradient>
    <mask id="hero-gridmask"><rect width="1200" height="460" fill="url(#hero-gridfade)"/></mask>
    <linearGradient id="hero-mf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".36" stop-color="#fff"/></linearGradient>
    <mask id="hero-fade" maskUnits="userSpaceOnUse" x="700" y="0" width="500" height="460"><rect x="700" y="0" width="500" height="460" fill="url(#hero-mf)"/></mask>
    <linearGradient id="hero-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient>
    <linearGradient id="hero-tk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="hero-tkmask" maskUnits="userSpaceOnUse" x="0" y="404" width="1200" height="40"><rect x="0" y="404" width="1200" height="40" fill="url(#hero-tk)"/></mask>
    <linearGradient id="hero-stroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.accentSoft}"/><stop offset="1" stop-color="${C.accent}"/></linearGradient>
  </defs>
  <rect width="1200" height="460" fill="url(#hero-grid)" mask="url(#hero-gridmask)"/>
  <g clip-path="url(#hero-clip)">
    <circle cx="985" cy="215" r="196" fill="none" stroke="${C.accent}" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round" class="ring"/>
    <circle cx="985" cy="215" r="150" fill="none" stroke="${C.glow}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="2 10"><animateTransform attributeName="transform" type="rotate" from="0 985 215" to="360 985 215" dur="50s" repeatCount="indefinite"/></circle>
    <g><circle cx="985" cy="19" r="5" fill="${C.glow}"/><animateTransform attributeName="transform" type="rotate" from="0 985 215" to="360 985 215" dur="16s" repeatCount="indefinite"/></g>
    <g class="photo-in"><image href="data:image/jpeg;base64,${PHOTO}" x="690" y="14" width="500" height="625" preserveAspectRatio="xMidYMin slice" mask="url(#hero-fade)"/></g>
    <rect x="0" y="330" width="1200" height="130" fill="url(#hero-bottom)"/>
  </g>
  <g class="rise">
    <g transform="translate(64 58)"><rect width="262" height="32" rx="16" fill="rgba(48,209,88,.1)" stroke="rgba(48,209,88,.38)"/><circle cx="18" cy="16" r="4" fill="${C.green}"><animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/></circle><text class="mono" x="32" y="20" font-size="11" letter-spacing="1.2" fill="${C.green}">AVAILABLE FOR WORK · JHANSI, IN</text></g>
    <text class="sans" x="60" y="190" font-size="96" font-weight="800" letter-spacing="-4" fill="${C.text}">ANURAG</text>
    <text class="sans" x="60" y="276" font-size="96" font-weight="800" letter-spacing="-4" fill="url(#hero-stroke)">KANAUJIYA</text>
  </g>
  ${roleSvg.replace(/y="304"/g, 'y="322"')}
  <path d="M66 352 H520 L560 330 H700" fill="none" stroke="${C.accent}" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" pathLength="100" class="draw" style="animation-delay:1.6s"/>
  <circle cx="700" cy="330" r="4" fill="${C.glow}" class="twinkle" style="animation-delay:3s"/>
  ${[[640, 70], [560, 120], [610, 210], [470, 60], [720, 250], [330, 40], [1150, 380]].map(([x, y], i) => `<circle class="twinkle" style="animation-delay:${(i * 0.55).toFixed(2)}s" cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.2}" fill="${i % 3 === 0 ? C.glow : C.accentPale}"/>`).join("")}
  ${float(1000, 330, "CURRENTLY", "Siharilabs · SWE", 0, 6)}
  ${float(1058, 64, "Next.js", "", 1.2, 5)}
  ${float(720, 330, "GSAP", "", 2.1, 7)}
  <g mask="url(#hero-tkmask)"><g transform="translate(0 424)">
    <g><animateTransform attributeName="transform" type="translate" from="0 0" to="${-Math.round(total)} 0" dur="${Math.round(total / 55)}s" repeatCount="indefinite"/>
      <g transform="translate(40 0)">${items}</g><g transform="translate(${Math.round(total) + 40} 0)">${items}</g><g transform="translate(${Math.round(total) * 2 + 40} 0)">${items}</g>
    </g></g></g>
  <path d="M40 396 H1160" stroke="#fff" stroke-opacity=".1"/>`;
  write("hero.svg", frame(1200, 460, "hero", body));
}

/* --------------------------- SOCIAL BUTTONS ------------------------- */
const ICONS = {"github": "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12", "gmail": "M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z", "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "vercel": "M24 22.525H0l12-21.05 12 21.05z", "linkedin": "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"};
const socials = [
  ["social-portfolio", "Portfolio", "View my work", "vercel", C.accent],
  ["social-linkedin", "LinkedIn", "Connect with me", "linkedin", C.accent],
  ["social-github", "GitHub", "@anuragkanaujiya", "github", "#FFFFFF"],
  ["social-email", "Email", "Say hello", "gmail", C.glow],
  ["social-instagram", "Instagram", "@anurag_developer_", "instagram", C.glow],
];
socials.forEach(([id, label, sub, icon, col], i) => {
  const W = 210, H = 64;
  const body = `
  <g class="rise d${(i % 5) + 1}">
    <rect x="14" y="14" width="36" height="36" rx="11" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-opacity=".4"/>
    <g transform="translate(22 22) scale(.83)"><path d="${ICONS[icon]}" fill="${col}"/></g>
    <text class="sans" x="62" y="30" font-size="15" font-weight="700" fill="${C.text}">${esc(label)}</text>
    <text class="mono" x="62" y="47" font-size="10" fill="${C.dim}">${esc(sub)}</text>
    <g transform="translate(${W - 32} 22)"><circle cx="10" cy="10" r="11" fill="#fff" fill-opacity=".06"/><path d="M5 15 L15 5 M7 5 H15 V13" stroke="${C.muted}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
  </g>`;
  write(`${id}.svg`, frame(W, H, id, body, { orb: false, trace: true, r: 18 }));
});

/* ----------------------------- TITLES ------------------------------- */
const titles = [
  ["title-about", "01", "ABOUT", "Hello, I'm", "Anurag."],
  ["title-experience", "02", "EXPERIENCE", "Shipping in", "production."],
  ["title-work", "03", "SELECTED WORK", "Products,", "not tutorials."],
  ["title-toolkit", "04", "TOOLKIT", "The tools I", "reach for."],
  ["title-commits", "05", "COMMIT LOG", "Proof of work,", "daily."],
  ["title-connect", "06", "CONNECT", "Let's build", "something fast."],
];
for (const [name, n, label, a1, b1] of titles) {
  const body = `
  <g class="rise"><circle cx="8" cy="27" r="3.5" fill="${C.glow}"><animate attributeName="opacity" values="1;.2;1" dur="1.8s" repeatCount="indefinite"/></circle>
  <text class="mono" x="22" y="31" font-size="12" letter-spacing="3" fill="${C.accentSoft}">${n} · ${label}</text></g>
  <g class="rise d1"><text class="sans" x="2" y="76" font-size="38" font-weight="700" letter-spacing="-1" fill="${C.text}">${esc(a1)} <tspan fill="url(#${name}-grad)">${esc(b1)}</tspan></text></g>
  <path d="M4 94 H1196" stroke="#FFF" stroke-opacity=".1" stroke-width="1" fill="none"/>
  <path d="M4 94 H1196" stroke="${C.accent}" stroke-width="2" fill="none" stroke-linecap="round" pathLength="100" class="draw"/>
  <circle r="4" fill="${C.glow}" opacity="0"><animateMotion path="M4 94 H1196" dur="2.4s" begin="1.6s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".65 0 .35 1"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.05;.9;1" dur="2.4s" begin="1.6s" fill="freeze"/></circle>`;
  const svg = frame(1200, 108, name, body, { orb: false }).replace(/<rect width="1200" height="108" rx="20" fill="url\(#[^)]+-bg\)"\/>/, "").replace(/<rect x="\.5"[^>]*\/>/, "");
  write(name + ".svg", svg);
}

/* ------------------------------ ABOUT ------------------------------- */
let typedN = 0;
function typed(arr, x, y, lh, attrs, start) {
  let t = start, out = "";
  arr.forEach((l, i) => {
    const w = Math.round(l.length * 8.4 + 12), dur = Math.max(0.5, l.length * 0.028), id = `ty${typedN++}`;
    out += `<clipPath id="${id}"><rect x="${x - 2}" y="${y + i * lh - 18}" width="0" height="26"><animate attributeName="width" from="0" to="${w}" dur="${dur.toFixed(2)}s" begin="${t.toFixed(2)}s" fill="freeze" calcMode="linear"/></rect></clipPath><g clip-path="url(#${id})"><text x="${x}" y="${y + i * lh}" ${attrs}>${esc(l)}</text></g>`;
    t += dur;
  });
  const last = arr[arr.length - 1];
  out += `<rect x="${x + Math.round(last.length * 8.4) + 4}" y="${y + (arr.length - 1) * lh - 15}" width="2" height="19" fill="${C.accentSoft}" opacity="0"><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.02;.5;.52;1" dur="1.1s" begin="${t.toFixed(2)}s" repeatCount="indefinite"/></rect>`;
  return out;
}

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
  ${typed(bio, 310, 82, 27, `class="sans" font-size="16" fill="${C.muted}"`, 0.7)}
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
      .map((p, pi) => {
        const ls = wrap(p, 62);
        const out = `<g class="rise d${i * 3 + pi + 2}"><circle cx="${x + 22}" cy="${y - 4}" r="2.5" fill="${j.now ? C.glow : C.accentSoft}"/>${lines(ls, x + 36, y, 19, `class="sans" font-size="13.5" fill="${C.muted}"`)}</g>`;
        y += ls.length * 19 + 8;
        return out;
      })
      .join("\n    ");
    const chips = chipRow(x + 22, 252, j.tech, 500).svg;
    return `<g class="pop d${i * 3 + 1}">
    <rect x="${x}" y="28" width="550" height="298" rx="18" fill="${C.surface}" fill-opacity=".6" stroke="${j.now ? "rgba(0,128,255,.5)" : "rgba(255,255,255,.08)"}"/>
    <rect x="${x + .5}" y="28.5" width="549" height="297" rx="17.5" fill="none" stroke="${j.now ? C.accentSoft : C.dim}" stroke-width="1.6" stroke-linecap="round" pathLength="100" class="trace" style="animation-duration:${j.now ? 6 : 9}s"/>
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
    ["LANGUAGES", ["TypeScript", "JavaScript", "Python", "HTML5", "CSS3"], 0],
    ["FRONTEND", ["Next.js", "React", "Tailwind", "GSAP", "Framer Motion", "Lenis", "Three.js", "React Query"], 1],
    ["BACKEND", ["Node.js", "Express", "REST APIs", "Socket.io", "JWT", "Prisma"], 0],
    ["DATABASES", ["PostgreSQL", "MongoDB", "Redis"], 0],
    ["INTEGRATIONS", ["WhatsApp Business API", "Webhooks", "OAuth 2.0", "Nodemailer"], 0],
    ["TOOLS & INFRA", ["Git", "GitHub", "Postman", "Vercel", "Render", "Linux", "Figma"], 0],
    ["AI-ASSISTED DEV", ["Claude", "Antigravity", "GitHub Copilot", "v0.dev"], 1],
  ];
  const GAP = 40, M = 40;
  const layout = [[0, 1, 2, 3], [4, 5, 6]];
  let y = 40;
  const panels = [], centers = {};
  layout.forEach((row) => {
    const w = (1200 - 2 * M - (row.length - 1) * GAP) / row.length;
    const built = row.map((gi, ci) => {
      const [k, items, accent] = groups[gi];
      const x = M + ci * (w + GAP);
      const r = chipRow(x + 18, y + 54, items, w - 36, accent ? undefined : { fill: "rgba(255,255,255,.05)", stroke: "rgba(255,255,255,.14)", color: C.text });
      return { gi, k, x, w, r, accent };
    });
    const h = Math.max(...built.map((b2) => b2.r.bottom - y)) + 18;
    built.forEach((b2, n) => {
      centers[b2.gi] = [b2.x + b2.w / 2, y + h / 2, b2.x, b2.w, y, h];
      panels.push(`<g class="pop d${(b2.gi % 6) + 1}"><rect x="${b2.x}" y="${y}" width="${b2.w}" height="${h}" rx="18" fill="#0C0C0E" stroke="${b2.accent ? "rgba(0,128,255,.45)" : "rgba(255,255,255,.1)"}"/><circle class="twinkle" style="animation-delay:${(b2.gi * 0.4).toFixed(1)}s" cx="${b2.x + 20}" cy="${y + 26}" r="3.5" fill="${b2.accent ? C.accent : C.glow}"/><text class="mono" x="${b2.x + 32}" y="${y + 30}" font-size="11" letter-spacing="2" fill="${b2.accent ? C.accentSoft : C.dim}">${esc(b2.k)}</text>${b2.r.svg}</g>`);
    });
    y += h + GAP;
  });
  const c = centers;
  const web = [
    `M${c[0][0]} ${c[0][1]} L${c[1][0]} ${c[1][1]} L${c[2][0]} ${c[2][1]} L${c[3][0]} ${c[3][1]}`,
    `M${c[1][0]} ${c[1][1]} L${c[4][0]} ${c[4][1]} L${c[5][0]} ${c[5][1]} L${c[6][0]} ${c[6][1]}`,
    `M${c[2][0]} ${c[2][1]} L${c[5][0]} ${c[5][1]}`,
    `M${c[3][0]} ${c[3][1]} L${c[6][0]} ${c[6][1]}`,
    `M${c[0][0]} ${c[0][1]} L${c[4][0]} ${c[4][1]}`,
  ];
  const webSvg = web.map((d, i) => `<path d="${d}" fill="none" stroke="${C.accent}" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="6 7" pathLength="100"/><path d="${d}" fill="none" stroke="${C.accentSoft}" stroke-width="1.6" stroke-linecap="round" pathLength="100" class="draw" style="animation-delay:${(0.9 + i * 0.25).toFixed(2)}s"/>`).join("");
  const pulses = web.slice(0, 3).map((d, i) => `<circle r="4" fill="${i === 1 ? C.glow : C.accentPale}" opacity="0"><set attributeName="opacity" to="1" begin="${2 + i}s" fill="freeze"/><animateMotion path="${d}" dur="${7 + i * 2}s" begin="${2 + i}s" repeatCount="indefinite"/></circle>`).join("");
  write("stack.svg", frame(1200, y - GAP + 40, "stack", webSvg + panels.join("\n  ") + pulses));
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

/* ---------------------------- ID BADGE CARD -------------------------- */
{
  let total = 0, active = 0, run = 0, best = 0;
  try {
    const d = JSON.parse(fs.readFileSync("data/contributions.json", "utf8"));
    for (const x of d.days) {
      total += x.count;
      if (x.count > 0) { active++; best = Math.max(best, ++run); } else run = 0;
    }
  } catch {}
  const MON = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const now = new Date();
  const snap = `${String(now.getUTCDate()).padStart(2, "0")} ${MON[now.getUTCMonth()]} ${now.getUTCFullYear()}`;

  // odometer: each digit is a rolling column, other characters are static
  let clipN = 0, clips = "";
  const odo = (value, x, y, size, delay) => {
    const lh = Math.round(size * 1.15), cw = Math.round(size * 0.62);
    let cx = x, out = "", still = "";
    [...value].forEach((ch, i) => {
      if (/\d/.test(ch)) {
        const d = Number(ch);
        const rows = Array.from({ length: 20 }, (_, k) => `<text x="${cx}" y="${y + (k + 0.82) * lh}" font-size="${size}" class="num">${k % 10}</text>`).join("");
        const cid = `idc-c${clipN++}`;
        clips += `<clipPath id="${cid}"><rect x="${cx}" y="${y}" width="${cw}" height="${lh}"/></clipPath>`;
        out += `<g clip-path="url(#${cid})"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 ${-(d + 10) * lh}" keyTimes="0;1" calcMode="spline" keySplines=".16 1 .3 1" dur="${(1.6 + i * 0.18).toFixed(2)}s" begin="${delay}s" fill="freeze"/>${rows}</g></g>`;
        cx += cw;
      } else {
        out += `<text x="${cx}" y="${y + lh * 0.82}" font-size="${size}" class="num">${ch}</text>`;
        cx += Math.round(size * 0.3);
      }
    });
    still = `<text x="${x}" y="${y + lh * 0.82}" font-size="${size}" class="num">${value}</text>`;
    return `<g class="motion">${out}</g><g class="still" style="display:none">${still}</g>`;
  };

  // deterministic barcode
  let seed = 1337;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let bx = 116, bars = "";
  while (bx < 412) {
    const w = rnd() > 0.7 ? 2.5 : 1;
    bars += `<rect x="${bx.toFixed(1)}" y="604" width="${w}" height="${rnd() > 0.8 ? 40 : 34}" fill="#9CB2D2"/>`;
    bx += w + 2.6;
  }

  const tiles = [
    ["CURRENT ROLE", "Software Engineer", "Siharilabs · Apr 2026 – Now"],
    ["CORE STACK", "Next.js · React · Node", "TypeScript · PostgreSQL · GSAP"],
    ["BASED IN", "Jhansi, India", "Remote friendly"],
    ["OPEN TO", "Collabs · Open source", "Full-time · Freelance"],
  ];
  const tileSvg = tiles
    .map(([k, v, sub], i) => {
      const x = 520 + (i % 2) * 330, y = 330 + Math.floor(i / 2) * 104;
      return `<g transform="translate(${x} ${y})"><g class="enter" style="animation-delay:${(0.9 + i * 0.12).toFixed(2)}s"><rect width="312" height="90" rx="14" fill="#0E0E10" stroke="#FFFFFF" stroke-opacity=".1"/><rect x="0" y="20" width="3" height="50" rx="1.5" fill="${i === 0 ? C.glow : C.accent}"/><text class="mono lbl" x="22" y="28" font-size="10.5" letter-spacing="1.6">${k}</text><text x="22" y="54" font-size="21" fill="#FFFFFF">${esc(v)}</text><text class="mono" x="22" y="75" font-size="11" fill="${C.dim}" style="fill:${C.dim}">${esc(sub)}</text></g></g>`;
    })
    .join("\n  ");

  const counters = [[String(total.toLocaleString("en-US")), "CONTRIBUTIONS · 12 MO"], [String(active), "ACTIVE DAYS"], [String(best), "LONGEST STREAK"]];
  const counterSvg = counters
    .map(([v, l], i) => `<g><text class="mono lbl" x="${520 + i * 220}" y="196" font-size="10.5" letter-spacing="1.8">${l}</text>${odo(v, 520 + i * 220, 204, 64, (0.5 + i * 0.15).toFixed(2))}</g>`)
    .join("\n  ");

  const tags = chipRow(520, 560, ["Next.js", "React", "TypeScript", "Tailwind", "GSAP", "Node.js", "PostgreSQL", "WhatsApp API"], 640);

  const body = `
  <style>
    text{font-family:${SANS};font-weight:700;fill:#F2F5FF}
    .mono{font-family:${MONO};font-weight:400}
    .lbl{fill:${C.accentSoft}}
    .num{fill:#FFFFFF;font-variant-numeric:tabular-nums}
    .enter{animation:entry 1s cubic-bezier(.16,1,.3,1) both}
    .pulse{animation:pulse 2.4s ease-in-out infinite both}
    .swing{transform-origin:268px 24px;animation:swing 5.8s ease-in-out infinite both}
    .scan{animation:scan 6s ease-in-out infinite both}
    @keyframes entry{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
    @keyframes swing{0%,100%{transform:rotate(-1.7deg)}50%{transform:rotate(1.7deg)}}
    @keyframes scan{0%,25%{transform:translateY(-240px)}65%,100%{transform:translateY(240px)}}
    @media(prefers-reduced-motion:reduce){*{animation:none!important}.motion{display:none}.still{display:inline!important}}
  </style>
  <defs>
    <pattern id="idc-dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#99B1DB" opacity=".13"/></pattern>
    <pattern id="idc-carbon" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V8" stroke="#4B6D9C" stroke-opacity=".12" stroke-width="2"/></pattern>
    <linearGradient id="idc-steel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E7EFFF"/><stop offset=".2" stop-color="#526178"/><stop offset=".45" stop-color="#ECF4FF"/><stop offset=".6" stop-color="#788AA7"/><stop offset="1" stop-color="#26364D"/></linearGradient>
    <linearGradient id="idc-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.accent}" stop-opacity="0"/><stop offset=".85" stop-color="${C.accentSoft}" stop-opacity=".35"/><stop offset="1" stop-color="${C.accentPale}" stop-opacity=".9"/></linearGradient>
    <linearGradient id="idc-shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>
    <radialGradient id="idc-halo"><stop stop-color="${C.accent}" stop-opacity=".38"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient>
    <radialGradient id="idc-red"><stop stop-color="${C.glow}" stop-opacity=".22"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>
    <filter id="idc-shadow" x="-50%" y="-30%" width="200%" height="180%"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#000" flood-opacity=".7"/></filter>
    <image id="idc-img" href="data:image/jpeg;base64,${b64("anurag.jpg")}" x="100" y="238" width="336" height="420" preserveAspectRatio="xMidYMin slice"/>
    ${clips}
    <clipPath id="idc-photo"><rect x="115" y="253" width="306" height="235" rx="12"/></clipPath>
    <clipPath id="idc-outer"><rect x="1" y="1" width="1198" height="758" rx="22"/></clipPath>
  </defs>
  <g clip-path="url(#idc-outer)">
    <ellipse cx="260" cy="400" rx="300" ry="360" fill="url(#idc-halo)"/>
    <ellipse cx="450" cy="720" rx="260" ry="260" fill="url(#idc-red)"/>
    <rect x="2" y="2" width="1196" height="756" fill="url(#idc-dots)"/>
    <text x="37" y="178" font-size="100" style="fill:#0B1A33">THE</text>
    <text x="37" y="266" font-size="100" style="fill:#0B1A33">BUILDER.</text>
    <text x="38" y="716" font-size="49" style="fill:#102548">BEHIND THE CODE.</text>

    <text class="mono lbl" x="520" y="52" font-size="11" letter-spacing="1.8">07 / BUILDER CREDENTIALS</text>
    <text x="516" y="112" font-size="46">BUILT. SHIPPED. LIVE.</text>
    <text class="mono" x="520" y="140" font-size="11" style="fill:#8E9DB9">PUBLIC SNAPSHOT / ${snap}</text>
    <circle class="pulse" cx="1126" cy="48" r="4" style="fill:${C.green}"/><text class="mono" x="1112" y="52" font-size="11" text-anchor="end" style="fill:${C.green}">LIVE DATA</text>
    <path d="M520 160 H1160" stroke="#FFFFFF" stroke-opacity=".1"/>
    ${counterSvg}
    ${tileSvg}
    <g class="enter" style="animation-delay:1.4s">${tags.svg}</g>
    <g class="enter" style="animation-delay:1.6s"><circle class="pulse" cx="526" cy="650" r="5" style="fill:${C.green}"/><text class="mono" x="542" y="654" font-size="12" style="fill:${C.green}">AVAILABLE FOR WORK</text><text class="mono" x="1160" y="654" font-size="12" text-anchor="end" style="fill:${C.accentSoft}">portfolio-chi-navy-36.vercel.app ↗</text></g>

    <g class="motion">
      <animateTransform attributeName="transform" type="translate" begin="0s" dur="1.65s" values="0 -720;0 -720;0 9;0 -3;0 0" keyTimes="0;.06;.74;.88;1" fill="freeze"/>
      <g class="swing">
        <rect x="244" y="-55" width="48" height="217" rx="7" fill="#0D2F66" stroke="#367BE0"/>
        <rect x="247" y="-54" width="42" height="215" rx="5" fill="url(#idc-carbon)"/>
        <path d="M249 -20 L249 155" stroke="#689DDD" stroke-width="1.5" fill="none"/><path d="M287 -20 L287 155" stroke="#071D40" stroke-width="1.5" fill="none"/>
        <text class="mono" x="276" y="-17" font-size="10" transform="rotate(90 276 -17)" style="fill:#D8E8FF">ANURAG // SIHARILABS</text>
        <rect x="246" y="147" width="44" height="42" rx="8" fill="url(#idc-steel)" stroke="#B7C9E1"/>
        <rect x="255" y="156" width="26" height="20" rx="4" fill="#070E1C" stroke="#193451"/>
        <rect x="251" y="177" width="34" height="29" rx="8" fill="url(#idc-steel)" stroke="#A9B9D0"/>
        <g filter="url(#idc-shadow)"><rect x="93" y="191" width="350" height="473" rx="20" fill="#0D1522" stroke="#518FEA"/><rect x="96" y="194" width="344" height="467" rx="18" fill="url(#idc-carbon)"/></g>
        <rect x="95" y="193" width="346" height="7" rx="3" fill="${C.glow}"/>
        <rect x="242" y="202" width="51" height="8" rx="4" fill="#030711" stroke="#223B5B"/>
        <text x="116" y="238" font-size="19">AK / BUILDER PASS</text>
        <text class="mono" x="400" y="237" font-size="15" text-anchor="end" style="fill:${C.accent}">2026</text>
        <rect x="115" y="253" width="306" height="235" rx="12" fill="#050B18" stroke="#28558B"/>
        <g clip-path="url(#idc-photo)">
          <use href="#idc-img"/>
          <rect x="115" y="253" width="306" height="235" fill="url(#idc-shade)"/>
          <rect class="scan" x="115" y="253" width="306" height="70" fill="url(#idc-scan)"/>
        </g>
        <rect x="116" y="254" width="304" height="233" rx="11" fill="none" stroke="#8CC3FF" stroke-width="2" stroke-dasharray="60 1014"><animate attributeName="stroke-dashoffset" dur="5.5s" values="0;-1074" repeatCount="indefinite"/></rect>
        <rect x="126" y="452" width="164" height="26" rx="5" fill="${C.accent}"/>
        <text class="mono" x="138" y="469" font-size="10" letter-spacing="1" style="fill:#fff;font-weight:400">SOFTWARE ENGINEER</text>
        <text x="115" y="528" font-size="36">ANURAG</text>
        <text x="115" y="564" font-size="36">KANAUJIYA</text>
        <text class="mono" x="116" y="588" font-size="10" style="fill:#83A0C5">JHANSI / INDIA · @ SIHARILABS</text>
        <rect x="366" y="508" width="49" height="39" rx="7" fill="#D2AD60" stroke="#F8D894"/>
        <path d="M367 521 L414 521M367 534 L414 534M381 509 L381 546M400 509 L400 546" stroke="#917539" stroke-width="1.5" fill="none"/>
        ${bars}
        <text class="mono" x="116" y="658" font-size="9" letter-spacing="2" style="fill:#6F86A8">AK-2026 · github.com/anuragkanaujiya</text>
      </g>
    </g>

    <g class="still" style="display:none">
      <rect x="93" y="191" width="350" height="473" rx="20" fill="#0D1522" stroke="#518FEA"/>
      <rect x="95" y="193" width="346" height="7" rx="3" fill="${C.glow}"/>
      <text x="116" y="238" font-size="19">AK / BUILDER PASS</text>
      <use href="#idc-img" clip-path="url(#idc-photo)"/>
      <text x="115" y="528" font-size="36">ANURAG</text><text x="115" y="564" font-size="36">KANAUJIYA</text>
    </g>
  </g>
  <rect x="1" y="1" width="1198" height="758" rx="22" fill="none" stroke="#FFFFFF" stroke-opacity=".12"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="760" viewBox="0 0 1200 760" role="img" aria-labelledby="idc-t idc-d"><title id="idc-t">Anurag Kanaujiya — builder ID</title><desc id="idc-d">Animated ID badge: Software Engineer at Siharilabs, Jhansi India. ${total} contributions in the last year, ${active} active days, longest streak ${best} days. Snapshot ${snap}.</desc><rect width="1200" height="760" rx="22" fill="#000"/>${body}</svg>
`;
  write("id-card.svg", svg);
}

/* ------------------------------ FOOTER ------------------------------ */
write(
  "footer.svg",
  frame(1200, 230, "footer", `
  <defs><clipPath id="foot-face"><circle cx="600" cy="62" r="34"/></clipPath></defs>
  <g class="pop"><circle cx="600" cy="62" r="42" fill="none" stroke="${C.accent}" stroke-opacity=".25"/>
  <circle cx="600" cy="62" r="40" fill="none" stroke="${C.accentSoft}" stroke-width="2" stroke-linecap="round" pathLength="100" class="trace" style="animation-duration:5s"/>
  <image href="data:image/jpeg;base64,${b64("anurag-face.jpg")}" x="566" y="28" width="68" height="68" clip-path="url(#foot-face)"/></g>
  <text class="sans write" x="600" y="148" font-size="46" font-weight="600" letter-spacing="-1.2" text-anchor="middle" fill="${C.text}" stroke="${C.text}" stroke-width="1">Anurag Kanaujiya</text>
  <path d="M430 168 H770" stroke="${C.glow}" stroke-width="2.5" stroke-linecap="round" fill="none" pathLength="100" class="draw" style="animation-delay:2.4s"/>
  <g class="rise" style="animation-delay:3s"><text class="mono" x="600" y="198" font-size="12" letter-spacing="3" text-anchor="middle" fill="${C.dim}">FAST · ANIMATED · PRODUCTION-GRADE</text></g>
  <g class="twinkle"><circle cx="360" cy="150" r="2.5" fill="${C.accentSoft}"/></g><g class="twinkle" style="animation-delay:1.1s"><circle cx="850" cy="120" r="2.5" fill="${C.glow}"/></g><g class="twinkle" style="animation-delay:2s"><circle cx="1000" cy="170" r="2" fill="${C.accentSoft}"/></g>`)
);
