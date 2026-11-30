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

const LIGHT = process.env.THEME === "light";
// Portfolio tokens (globals.css). Secondary accent is the portfolio's cyan beam
// color, so the whole system stays in one blue family, same as the resume.
const C = LIGHT
  ? {
      bg: "#F8FAFC", bg2: "#FFFFFF", surface: "#F1F5F9", surface2: "#E2E8F0", panel: "#FFFFFF",
      accent: "#0070F3", accentSoft: "#2563EB", accentPale: "#1D4ED8", glow: "#0891B2",
      text: "#0F172A", muted: "#475569", dim: "#64748B", green: "#16A34A", ink: "#0F172A",
      glowA: 0.1, glowA2: 0.07, chipFill: "rgba(0,112,243,.08)", chipStroke: "rgba(0,112,243,.3)",
      floatBg: "rgba(255,255,255,.88)", ghost1: "#E6EDF8", ghost2: "#D9E4F5",
    }
  : {
      bg: "#000000", bg2: "#0A0A0B", surface: "#1C1C1E", surface2: "#2A2A2D", panel: "#0C0C0E",
      accent: "#0080FF", accentSoft: "#4DA6FF", accentPale: "#8EC8FD", glow: "#67E8F9",
      text: "#FFFFFF", muted: "#A1A1A6", dim: "#8E8E93", green: "#30D158", ink: "#FFFFFF",
      glowA: 0.38, glowA2: 0.16, chipFill: "rgba(0,128,255,.12)", chipStroke: "rgba(77,166,255,.35)",
      floatBg: "rgba(20,20,24,.72)", ghost1: "#0B1A33", ghost2: "#102548",
    };
const ACC = LIGHT
  ? ["#0070F3", "#0891B2", "#4F46E5", "#0D9488", "#7C3AED", "#D97706", "#DB2777", "#059669", "#0284C7"]
  : ["#0080FF", "#67E8F9", "#818CF8", "#2DD4BF", "#A78BFA", "#F59E0B", "#F472B6", "#34D399", "#38BDF8"];
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
const hair = (a) => (LIGHT ? `rgba(15,23,42,${a})` : `rgba(255,255,255,${a})`);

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

const chip = (x, y, label, { fill = C.chipFill, stroke = C.chipStroke, color = C.accentPale } = {}) => {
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

function frame(w, h, id, body, { orb = true, trace = false, r = 20, traceColor, border = true } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="${id}-t">
  <title id="${id}-t">${id}</title>
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg2}"/><stop offset="1" stop-color="${C.bg}"/></linearGradient>
    <radialGradient id="${id}-glow" cx="90%" cy="0%" r="75%"><stop offset="0" stop-color="${C.accent}" stop-opacity="${C.glowA}"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-glow2" cx="4%" cy="105%" r="50%"><stop offset="0" stop-color="${C.glow}" stop-opacity="${C.glowA2}"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>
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
  ${border ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${Math.max(r - 0.5, 0)}" fill="none" stroke="${C.ink}" stroke-opacity=".1"/>` : ""}
  ${body}
  ${trace ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${r - 0.5}" fill="none" stroke="${traceColor || C.accentSoft}" stroke-width="1.6" stroke-linecap="round" pathLength="100" class="trace"/>` : ""}
</svg>
`;
}

import { images as IMGCFG, projects as SHOTCFG } from "../profile.images.mjs";
const b64 = (f) => fs.readFileSync(path.join(OUT, f)).toString("base64");
const MIME = { jpg: "jpeg", jpeg: "jpeg", png: "png", webp: "webp", gif: "gif" };
const mime = (f) => MIME[f.split(".").pop().toLowerCase()] || "jpeg";
/** Data URI for a configured image (see profile.images.mjs). */
const imgUri = (f) => `data:image/${mime(f)};base64,${b64(f)}`;
/** preserveAspectRatio value for a configured image key. */
const imgPar = (k) => `${IMGCFG[k].focus || "xMidYMin"} ${IMGCFG[k].fit || "slice"}`;
const duotone = (id, rgb) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues="0 ${rgb[0]}"/><feFuncG type="table" tableValues="0 ${rgb[1]}"/><feFuncB type="table" tableValues="0 ${rgb[2]}"/></feComponentTransfer></filter>`;
const write = (name, svg) => {
  if (LIGHT) name = name.replace(/\.svg$/, "-light.svg");
  if (process.env.ONLY && !process.env.ONLY.split(",").some((p) => name.startsWith(p))) return;
  fs.writeFileSync(path.join(OUT, name), svg, "utf8");
  console.log("wrote assets/" + name);
};

/* ------------------------------- HERO ------------------------------- */
{
  const PHOTO = b64(IMGCFG.hero.file);
  const HH = 640; // hero height: tall enough to show most of the portrait
  const roles = ["Founding Engineer @ AMP", "Next.js & React Architect", "Real-Time & AI Systems"];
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
  const float = (x, y, label, sub, delay, dur) => `<g transform="translate(${x} ${y})"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -9;0 0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1"/><rect width="${sub ? 168 : 120}" height="${sub ? 54 : 38}" rx="${sub ? 14 : 19}" fill="${C.floatBg}" stroke="${hair(.16)}"/><text class="mono" x="${sub ? 16 : 60}" y="${sub ? 24 : 24}" font-size="${sub ? 10 : 12}" letter-spacing="${sub ? 1.6 : 0}" ${sub ? "" : 'text-anchor="middle"'} fill="${sub ? C.accentSoft : C.text}">${esc(label)}</text>${sub ? `<text class="sans" x="16" y="43" font-size="14" font-weight="600" fill="${C.text}">${esc(sub)}</text>` : ""}</g></g>`;
  const body = `
  <defs>
    <clipPath id="hero-clip"><rect width="1200" height="${HH}"/></clipPath>
    <pattern id="hero-grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="${C.ink}" stroke-opacity=".045"/></pattern>
    <linearGradient id="hero-gridfade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#fff" stop-opacity=".15"/></linearGradient>
    <mask id="hero-gridmask"><rect width="1200" height="${HH}" fill="url(#hero-gridfade)"/></mask>
    <linearGradient id="hero-mf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset="${LIGHT ? ".42" : ".26"}" stop-color="#fff"/></linearGradient>
    <mask id="hero-fade" maskUnits="userSpaceOnUse" x="650" y="0" width="560" height="${HH}"><rect x="650" y="0" width="560" height="${HH}" fill="url(#hero-mf)"/></mask>
    <linearGradient id="hero-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg}" stop-opacity="0"/><stop offset="1" stop-color="${C.bg}"/></linearGradient>
    <linearGradient id="hero-tk" x1="0" y1="0" x2="1" y2="0">${LIGHT ? `<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".05" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset=".58" stop-color="#fff" stop-opacity="0"/>` : `<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>`}</linearGradient>
    <mask id="hero-tkmask" maskUnits="userSpaceOnUse" x="0" y="${HH - 56}" width="1200" height="40"><rect x="0" y="${HH - 56}" width="1200" height="40" fill="url(#hero-tk)"/></mask>
    <linearGradient id="hero-stroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.accentSoft}"/><stop offset="1" stop-color="${C.accent}"/></linearGradient>
  </defs>
  <rect width="1200" height="${HH}" fill="url(#hero-grid)" mask="url(#hero-gridmask)"/>
  <g clip-path="url(#hero-clip)">
    <g class="photo-in"><image href="data:image/${mime(IMGCFG.hero.file)};base64,${PHOTO}" x="650" y="0" width="560" height="700" preserveAspectRatio="${imgPar("hero")}" mask="url(#hero-fade)"/></g>
    <rect x="0" y="${HH - 130}" width="1200" height="130" fill="url(#hero-bottom)"/>
  </g>
  <g transform="translate(0 100)">
  <g class="rise">
    <g transform="translate(64 58)"><rect width="262" height="32" rx="16" fill="rgba(48,209,88,.1)" stroke="rgba(48,209,88,.38)"/><circle cx="18" cy="16" r="4" fill="${C.green}"><animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/></circle><text class="mono" x="32" y="20" font-size="11" letter-spacing="1.2" fill="${C.green}">AVAILABLE FOR WORK · JHANSI, IN</text></g>
    <text class="sans" x="60" y="190" font-size="96" font-weight="800" letter-spacing="-4" fill="${C.text}">ANURAG</text>
    <text class="sans" x="60" y="276" font-size="96" font-weight="800" letter-spacing="-4" fill="url(#hero-stroke)">KANAUJIYA</text>
  </g>
  ${roleSvg.replace(/y="304"/g, 'y="322"')}
  <path d="M66 352 H520 L560 330 H700" fill="none" stroke="${C.accent}" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" pathLength="100" class="draw" style="animation-delay:1.6s"/>
  <circle cx="700" cy="330" r="4" fill="${C.glow}" class="twinkle" style="animation-delay:3s"/>
  </g>
  ${[[640, 70], [560, 120], [610, 210], [470, 60], [720, 250], [330, 40], [1150, 380]].map(([x, y], i) => `<circle class="twinkle" style="animation-delay:${(i * 0.55).toFixed(2)}s" cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.2}" fill="${i % 3 === 0 ? C.glow : C.accentPale}"/>`).join("")}
  ${float(960, 470, "CURRENTLY", "AMP · Founding Eng", 0, 6)}
  ${float(1050, 90, "Next.js", "", 1.2, 5)}
  ${float(700, 440, "GSAP", "", 2.1, 7)}
  <g mask="url(#hero-tkmask)"><g transform="translate(0 ${HH - 36})">
    <g><animateTransform attributeName="transform" type="translate" from="0 0" to="${-Math.round(total)} 0" dur="${Math.round(total / 55)}s" repeatCount="indefinite"/>
      <g transform="translate(40 0)">${items}</g><g transform="translate(${Math.round(total) + 40} 0)">${items}</g><g transform="translate(${Math.round(total) * 2 + 40} 0)">${items}</g>
    </g></g></g>
  <path d="M40 ${HH - 64} H1160" stroke="${C.ink}" stroke-opacity=".1"/>`;
  write("hero.svg", frame(1200, HH, "hero", `<defs><radialGradient id="hero-lg" cx="18%" cy="85%" r="55%"><stop offset="0" stop-color="${C.accent}" stop-opacity="${LIGHT ? 0.1 : 0.2}"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="${HH}" fill="url(#hero-lg)"/>` + body, { orb: false, r: 0, border: false }));
}

/* --------------------------- SOCIAL BUTTONS ------------------------- */
const ICONS = {"github": "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12", "gmail": "M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z", "instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "vercel": "M24 22.525H0l12-21.05 12 21.05z", "linkedin": "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"};
const socials = [
  ["social-portfolio", "Portfolio", "View my work", "vercel", LIGHT ? "#000000" : "#FFFFFF"],
  ["social-linkedin", "LinkedIn", "Connect with me", "linkedin", "#0A66C2"],
  ["social-github", "GitHub", "@anuragkanaujiya", "github", LIGHT ? "#181717" : "#FFFFFF"],
  ["social-email", "Email", "Say hello", "gmail", "#EA4335"],
  ["social-instagram", "Instagram", "@anurag_developer_", "instagram", "#D62976"],
];
socials.forEach(([id, label, sub, icon, col], i) => {
  const W = 210, H = 64;
  const body = `
  <g class="rise d${(i % 5) + 1}">
    ${icon === "instagram" ? `<defs><linearGradient id="${id}-ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".25" stop-color="#FA7E1E"/><stop offset=".5" stop-color="#D62976"/><stop offset=".75" stop-color="#962FBF"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs>` : ""}
    <rect x="14" y="14" width="36" height="36" rx="11" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-opacity=".45"/>
    ${icon === "gmail"
      ? `<g transform="translate(20.1 23.1) scale(.27) translate(-52 -42)"><path fill="#4285F4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/><path fill="#34A853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/><path fill="#FBBC04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/><path fill="#EA4335" d="M72 74V48l24 18 24-18v26L96 92"/><path fill="#C5221F" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/></g>`
      : `<g transform="translate(22 22) scale(.83)"><path d="${ICONS[icon]}" fill="${icon === "instagram" ? `url(#${id}-ig)` : col}"/></g>`}
    <text class="sans" x="62" y="30" font-size="15" font-weight="700" fill="${C.text}">${esc(label)}</text>
    <text class="mono" x="62" y="47" font-size="10" fill="${C.dim}">${esc(sub)}</text>
    <g transform="translate(${W - 32} 22)"><circle cx="10" cy="10" r="11" fill="${C.ink}" fill-opacity=".06"/><path d="M5 15 L15 5 M7 5 H15 V13" stroke="${C.muted}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
  </g>`;
  write(`${id}.svg`, frame(W, H, id, body, { orb: false, trace: true, r: 18, traceColor: col }));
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
  <path d="M4 94 H1196" stroke="${C.ink}" stroke-opacity=".1" stroke-width="1" fill="none"/>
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
    ["AMP", "founding engineer", "current role"],
    ["3,593", "contributions", "in the last year"],
  ];
  const statSvg = stats
    .map(([v, l, s2], i) => `<g transform="translate(${310 + i * 168} 214)">
    <rect width="156" height="116" rx="16" fill="${C.surface}" stroke="${C.ink}" stroke-opacity=".08"/>
    <text class="sans" x="18" y="52" font-size="30" font-weight="700" letter-spacing="-.5" fill="${C.text}">${v}</text>
    <text class="mono" x="18" y="76" font-size="10.5" letter-spacing="1" fill="${C.accentSoft}">${l.toUpperCase()}</text>
    <text class="sans" x="18" y="96" font-size="11.5" fill="${C.dim}">${s2}</text>
  </g>`)
    .join("\n  ");
  const facts = [
    ["ROLE", "Founding Engineer @ AMP"],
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
  <image href="${imgUri(IMGCFG.about.file)}" x="52" y="92" width="196" height="196" clip-path="url(#about-face)" preserveAspectRatio="${imgPar("about")}"/>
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
      role: "Founding Engineer", company: "AMP Elevated Social India Pvt. Ltd.", meta: "Full-Time · Now", now: true, col: ACC[0],
      pts: [
        "Building Pankhuri, a subscription learning platform (web + iOS/Android)",
        "Next.js web, Express + Prisma API, Expo mobile app",
        "GitHub Actions CI/CD to AWS (EC2 + RDS)",
      ],
      tech: ["Next.js", "Expo", "Express", "Prisma", "PostgreSQL"],
    },
    {
      role: "Software Engineer", company: "Siharilabs Private Limited", meta: "Full-Time · From Apr 2026", now: false, col: ACC[1],
      pts: [
        "Shipped production features on the Chatverce platform (Next.js, Tailwind)",
        "Integrated Meta WhatsApp Business API workflows and webhooks",
        "Worked on Python services and PostgreSQL; fixed production issues",
      ],
      tech: ["Next.js", "Python", "PostgreSQL", "WhatsApp API"],
    },
    {
      role: "Full Stack Developer Intern", company: "Siharilabs Private Limited", meta: "Internship · Jan – Apr 2026", now: false, col: ACC[2],
      pts: [
        "Rebuilt the Chatverce frontend with Next.js and Tailwind",
        "Added React Query server-state caching",
        "Built responsive components and integrated backend APIs",
      ],
      tech: ["Next.js", "Tailwind", "React Query", "REST APIs"],
    },
  ];
  const CW = 372, CG = 22;
  const col = (j, i) => {
    const x = 40 + i * (CW + CG);
    let y = 134;
    const pts = j.pts
      .map((p, pi) => {
        const ls = wrap(p, 40);
        const out = `<g class="rise d${i * 2 + pi + 2}"><circle cx="${x + 22}" cy="${y - 4}" r="2.5" fill="${j.col}"/>${lines(ls, x + 36, y, 19, `class="sans" font-size="13.5" fill="${C.muted}"`)}</g>`;
        y += ls.length * 19 + 8;
        return out;
      })
      .join("\n    ");
    const chips = j.tech.length ? chipRow(x + 22, 262, j.tech, CW - 44, { fill: rgba(j.col, 0.1), stroke: rgba(j.col, 0.4), color: j.col }).svg : "";
    const mark = "";
    return `<g class="pop d${i * 2 + 1}">
    <rect x="${x}" y="28" width="${CW}" height="312" rx="18" fill="${C.surface}" fill-opacity=".6" stroke="${rgba(j.col, j.now ? 0.55 : 0.25)}"/>
    <rect x="${x + .5}" y="28.5" width="${CW - 1}" height="311" rx="17.5" fill="none" stroke="${j.col}" stroke-width="1.6" stroke-linecap="round" pathLength="100" class="trace" style="animation-duration:${j.now ? 6 : 9}s"/>
    ${mark}
    <text class="mono" x="${x + 22}" y="58" font-size="10.5" letter-spacing="1.8" fill="${j.col}">${esc(j.meta.toUpperCase())}</text>
    ${j.now ? `<g transform="translate(${x + CW - 62} 44)"><circle cx="6" cy="9" r="4" fill="${C.green}"><animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/></circle><text class="mono" x="16" y="13" font-size="10.5" fill="${C.green}">NOW</text></g>` : ""}
    <text class="sans" x="${x + 22}" y="90" font-size="22" font-weight="700" letter-spacing="-.4" fill="${C.text}">${esc(j.role)}</text>
    <text class="sans" x="${x + 22}" y="112" font-size="13" font-weight="600" fill="${j.col}">${esc(j.company)}</text>
    ${pts}
    ${chips}
  </g>`;
  };
  const body = `
  ${jobs.map(col).join("\n  ")}
  <text class="mono" x="40" y="368" font-size="11" fill="${C.dim}">AMP Elevated Social India (Pankhuri) · Siharilabs (Chatverce platform) · Freelance: Karmaadhar</text>`;
  write("experience.svg", frame(1200, 392, "experience", body));
}

/* ------------------------------ PROJECTS ---------------------------- */
// Cards show a real browser-window preview of the product (screenshots from the
// portfolio / Pankhuri), then title, description, highlights, stack and links.
// Facts come from the portfolio data; Karmaadhar publishes no prices or client
// contact details.
const cards = [
  ["Pankhuri", "SUBSCRIPTION LEARNING · AT AMP", "BUILT AT AMP", "Subscription video-learning platform for web and iOS/Android: free intros, a paywall, then every course.", ["Free intros", "Offline vault", "Web + iOS/Android"], ["Next.js", "Expo", "Express", "Prisma", "PostgreSQL"], "2026 · AMP", "https://www.pankhuri.co", "pankhuri"],
  ["Karmaadhar Job Portal", "JOB PORTAL · FREELANCE", "FREELANCE", "End-to-end job portal for candidates, employers and an owner admin, with live updates and role-based access.", ["OTP login", "6-stage applicant board", "Live updates"], ["Candidates", "Employers (HR)", "Owner admin"], "2026 · Client project", "https://karmaadhar.com", "karmaadhar"],
  ["Chatverce Platform", "FULL STACK · PRODUCTION CRM", "PRODUCTION", "Production CRM and automation platform built at Siharilabs, with real-time data and WhatsApp workflows.", ["Real-time data", "WhatsApp API", "React Query"], ["Next.js", "TypeScript", "Tailwind"], "Jan 2026 – 2026", "https://chatverce.com", "chatverce-new"],
  ["Acadma", "FULL STACK · LMS PLATFORM", "PRODUCTION", "E-learning platform with course management, video streaming and payments on a Node and Prisma backend.", ["Video streaming", "Payments", "JWT + OTP"], ["Next.js", "Node.js", "Prisma", "PostgreSQL"], "2026", "https://acadma.com", "acadma"],
  ["Intellix-AI", "FULL STACK · AI + WEBSOCKETS", "REAL-TIME", "Real-time AI chat platform with low-latency Socket.io messaging, Redis caching and OAuth email notifications.", ["Socket.io", "Redis cache", "OAuth email"], ["Next.js", "Node.js", "MongoDB", "Redis"], "Apr 2026", "https://intellix-ai-orcin.vercel.app/", "intellix-ai"],
  ["AK Atelier", "CREATIVE DEV · 3D WEB", "CREATIVE", "Creative dev studio exploring GSAP + Lenis scroll physics and immersive Three.js 3D experiences.", ["Three.js 3D", "Lenis scroll", "GSAP physics"], ["Next.js", "GSAP", "Lenis", "Three.js"], "Oct 2026 – now", "https://ak-atelier-topaz.vercel.app/", "ak-atelier"],
  ["SihariLabs Studio", "FRONTEND · AGENCY SITE", "AGENCY SITE", "Official website of the SihariLabs software studio with GSAP-driven interactions and a responsive UI.", ["GSAP animation", "Responsive", "Next.js"], ["Next.js", "GSAP", "Tailwind", "TypeScript"], "2026", "https://siharilabs.com", "siharilabs"],
  ["Foodii Delivery", "FULL STACK · WEB APP", "FULL STACK", "Food delivery app with dynamic listings, cart workflows and backend APIs for items, users and orders.", ["Dynamic listings", "Cart flow", "Order APIs"], ["Next.js", "Node.js", "MongoDB", "Tailwind"], "Nov 2025 – Jan 2026", "https://foodii-app.vercel.app", "foodii"],
  ["K72 Website Clone", "FRONTEND · ANIMATION", "FRONTEND", "Recreation of the award-winning K72 site with advanced GSAP scroll and hover animations.", ["GSAP scroll", "Hover effects", "Home + Agent pages"], ["React", "GSAP", "Tailwind"], "Nov – Dec 2025", "https://k72-clone.vercel.app", "k72-clone"],
];
const CARD_H = 412;
cards.forEach(([title, cat, tag, desc, hi, tech, date, url, shot], i) => {
  const id = `project-${i + 1}`;
  const A = C.accent;
  const ds = wrap(desc, 78);
  const isLink = url.startsWith("http");
  const host = isLink ? url.replace(/^https?:\/\//, "").replace(/\/$/, "").replace(/^www\./, "") : "private project";
  const tw = tag.length * 7 + 22;
  const cfg = SHOTCFG[shot];
  const shotFile = typeof cfg === "string" ? cfg : cfg ? cfg[LIGHT ? "light" : "dark"] : `shots/${shot}-${LIGHT ? "light" : "dark"}.jpg`;
  const chips = (y0) => chipRow(28, y0, tech, 534, { fill: hair(0.05), stroke: hair(0.16), color: C.text }).svg;
  const HY = 270 + ds.length * 19 + 14; // highlights row
  const CY = HY + 18; // chips row
  const hiSvg = hi.map((h, k) => { const x = 28 + k * 178; return `<circle cx="${x + 3}" cy="${HY - 4}" r="2.5" fill="${A}"/><text class="mono" x="${x + 12}" y="${HY}" font-size="11" fill="${C.muted}">${esc(h)}</text>`; }).join("");
  const prevY = 40, prevH = 148;
  const preview = `<image href="${imgUri(shotFile)}" x="14" y="${prevY}" width="562" height="${prevH}" preserveAspectRatio="xMidYMin slice" clip-path="url(#${id}-pc)"/>`;
  const body = `
  <defs><linearGradient id="${id}-g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity=".05"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></linearGradient>
  <clipPath id="${id}-pc"><path d="M14 ${prevY} H576 V${prevY + prevH - 12} a12 12 0 0 1 -12 12 H26 a12 12 0 0 1 -12 -12 Z"/></clipPath>
  <clipPath id="${id}-win"><rect x="14" y="14" width="562" height="${prevH + 26}" rx="14"/></clipPath>
  <filter id="${id}-blur" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <rect width="590" height="${CARD_H}" rx="20" fill="url(#${id}-g2)"/>
  <g><rect x="0" y="0" width="84" height="3" rx="1.5" fill="${A}"/><rect x="0" y="0" width="84" height="3" rx="1.5" fill="${A}" opacity=".5" filter="url(#${id}-blur)"/><animateTransform attributeName="transform" type="translate" values="22 0;484 0;22 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".65 0 .35 1;.65 0 .35 1" dur="${5 + (i % 4)}s" repeatCount="indefinite"/></g>
  <g class="rise d1">
    <rect x="14" y="14" width="562" height="${prevH + 26}" rx="14" fill="${C.panel}" stroke="${hair(0.16)}"/>
    <g clip-path="url(#${id}-win)"><rect x="14" y="14" width="562" height="26" fill="${hair(0.05)}"/><circle cx="30" cy="27" r="3.5" fill="${hair(0.3)}"/><circle cx="43" cy="27" r="3.5" fill="${hair(0.3)}"/><circle cx="56" cy="27" r="3.5" fill="${hair(0.3)}"/>
    <rect x="${295 - 105}" y="19" width="210" height="16" rx="8" fill="${hair(0.07)}"/><text class="mono" x="295" y="30.5" font-size="9" text-anchor="middle" fill="${C.dim}">${esc(host)}</text></g>
    ${preview}
    <g transform="translate(${562 - tw} 20)"><rect width="${tw}" height="14" rx="7" fill="${rgba(A, 0.16)}" stroke="${rgba(A, 0.5)}"/><text class="mono" x="${tw / 2}" y="10" font-size="8" letter-spacing="1.2" text-anchor="middle" fill="${A}">${esc(tag)}</text></g>
  </g>
  <g class="rise d2"><text class="mono" x="28" y="216" font-size="10.5" letter-spacing="2" fill="${A}">${esc(cat)}</text>
  <text class="sans" x="28" y="244" font-size="22" font-weight="700" letter-spacing="-.5" fill="${C.text}">${esc(title)}</text></g>
  <g class="rise d3">${lines(ds, 28, 270, 19, `class="sans" font-size="12.5" fill="${C.muted}"`)}${hiSvg}</g>
  <g class="pop d4">${chips(CY)}</g>
  <text class="mono" x="562" y="244" font-size="10.5" text-anchor="end" fill="${C.dim}">${esc(date)}</text>
  <path d="M28 ${CARD_H - 44} H562" stroke="${C.ink}" stroke-opacity=".08"/>
  <text class="mono" x="28" y="${CARD_H - 20}" font-size="10.5" fill="${C.dim}">${isLink ? "LIVE" : "PRIVATE"}</text>
  <text class="mono" x="562" y="${CARD_H - 20}" font-size="10.5" text-anchor="end" fill="${A}">${isLink ? esc(host) + " ↗" : "Client project · case study on portfolio ↗"}</text>`;
  write(`${id}.svg`, frame(590, CARD_H, id, body, { trace: true, traceColor: C.accentSoft, orb: false }));
});
write(
  "project-11.svg",
  frame(590, CARD_H, "project-11", `
  <g><rect x="0" y="0" width="72" height="3" rx="1.5" fill="${C.accent}"/><animateTransform attributeName="transform" type="translate" values="22 0;496 0;22 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".65 0 .35 1;.65 0 .35 1" dur="6s" repeatCount="indefinite"/></g>
  <text class="mono" x="28" y="70" font-size="10.5" letter-spacing="2" fill="${C.accentSoft}">PORTFOLIO</text>
  <text class="sans" x="28" y="140" font-size="40" font-weight="700" letter-spacing="-1.2" fill="${C.text}">See the full</text>
  <text class="sans" x="28" y="188" font-size="40" font-weight="700" letter-spacing="-1.2" fill="url(#project-11-grad)">case studies →</text>
  <text class="sans" x="28" y="228" font-size="14" fill="${C.muted}">Screenshots, stack breakdowns and highlights for every project.</text>
  <text class="mono" x="28" y="${CARD_H - 20}" font-size="10.5" fill="${C.accentSoft}">portfolio-chi-navy-36.vercel.app ↗</text>
  <g transform="translate(470 150)"><circle r="62" fill="none" stroke="${C.accent}" stroke-opacity=".4" stroke-dasharray="3 7"><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="20s" repeatCount="indefinite"/></circle><circle r="38" fill="${C.surface}" stroke="${C.accent}" stroke-opacity=".6"/><text class="mono" y="6" font-size="18" font-weight="600" text-anchor="middle" fill="${C.text}">AK</text></g>`, { orb: false })
);

/* ------------------------------- STACK ------------------------------ */
// Bento grid: tiles grouped by what each tool does, each with a small live
// animation. One accent (blue), real brand icons, hairline borders.
{
  const BI = {"openai": ["M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z", "#FFFFFF"], "typescript": ["M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z", "#3178C6"], "javascript": ["M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z", "#F7DF1E"], "python": ["M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z", "#4B8BBE"], "html5": ["M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z", "#E34F26"], "css3": ["M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z", "#2965F1"], "nextdotjs": ["M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z", "#FFFFFF"], "react": ["M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z", "#61DAFB"], "tailwindcss": ["M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z", "#06B6D4"], "greensock": ["M17.21 0c-.545.003-1.084.134-1.256.367-.11.165-.192 1.196-.11 1.718 0 0 .032.345.09.614a14.6 14.6 0 0 1-.02.182 7.024 7.024 0 0 1-.097.605c-.01.056-.207.095-.425.152a2.495 2.495 0 0 0-.138-.042c-.234-.069-.385.123-.618.26-.069-.04-.371-.178-.536-.082-.165.096-.275.193-.44.261-.082-.041-.302-.041-.48.028a1.27 1.27 0 0 0-.483.278c-2.314.58-4.813 1.635-5.012 1.741-1.017.522-2.679 1.415-3.434 2.033-1.291 1.071-2.06 2.322-2.363 3.242-.385 1.14-.275 1.827.096 1.387.298-.366 1.632-1.454 2.475-1.999l-.002.007a3.219 3.219 0 0 1 .44-.26l.233-.124.505-.323c.602.552.803 1.433.937 2.63.22 1.841 1.704 2.693 3.434 2.72 1.8.028 2.446.399 3.119 1.305.153.201.318.307.47.368a1.954 1.954 0 0 0-.16.405c-.075.17-.125.38-.157.608a.157.157 0 0 0-.03.075c-.068.536-.055 1.8-.068 2.473-.014.673-.028.77-.083.866-.055.11-.11.178-.178.467-.069.302-.193.384-.316.631-.206.385-.165.81.041 1.003.206.192.77.481 1.538.385.77-.096.88-.151.756-.893-.014-.11-.192-.605-.137-.797.082-.206-.096-.563-.055-.577.041-.014.096-.288.096-.426 0-.137-.014-.796.137-1.14.062-.14.193-.46.326-.785.442-.723.459-1.161.48-1.41.03-.202.046-.46.018-.744.055-.083.289-.275.316-.646 0 0 .644-.337 1.102-1.148.16.557.31.91.286 1.272-.499.39-.684.678-.76.959-.048-.02-.076-.037-.11-.04h-.027a.437.437 0 0 0-.106.029c-.192.068-.041 1.318.165 1.827.206.508.316.81.398 1.36.083.549-.192 1.222-.302 1.524 0 0-.179.536.233.824.358.248 1.704.18 2.308.18.605 0 1.511.219 2.088.109.715-.124.824-.55.399-.77-.426-.22-1.072-.329-1.91-.933-.22-.152-.522-.289-.563-.412-.041-.124-.041-.838-.027-1.457.013-.618.22-1.414.288-1.84.064-.398-.076-.388-.262-.351.032-.147.066-.292.097-.446.344-.632.193-1.223.193-1.223.82-1.044.4-3.27.22-4.048.64.303.96.188.96.188.102-.055.192-.134.274-.224.337-.362.51-.916.51-.916V11c.782-.783 1.151-1.936.26-2.692a1.331 1.331 0 0 0-.219-1.263 1.56 1.56 0 0 0-.37-1.731 1.36 1.36 0 0 0-.487-.297c-.2-.295-.245-.417-.572-.349-.15-.165-.178-.288-.494-.178 0 0-.096-.234-.275-.289a.25.25 0 0 0-.05-.015c-.302-.21-.576-.215-.772-.16-.064-.048-.061-.124-.07-.388-.008-.2-.019-.486-.031-.744.027-.328.102-.974.126-1.303.028-.37.042-.948-.123-1.195C18.303.12 17.754-.003 17.21 0zm-.005.34c.7 0 1.002.22 1.044.343.013.028.082.495.04.797-.013.11-.027.509-.054.687-.014.179-.069.385-.124.673-.041.234-.233.495-.384.536-.261.069-.742.055-1.017 0-.069-.014-.124-.055-.192-.096-.151-.248-.234-.44-.261-.742-.028-.289-.083-.412-.096-.632-.014-.33-.014-.55-.014-.55.014-.178.069-.618.069-.659.013-.123.233-.357.989-.357zm-1.133 2.702c.146.149.301.306.432.416.124.11.426.096.7.096.248 0 .468.028.564-.027.154-.077.355-.235.523-.394.011.152.022.304.026.435.01.295-.043.468.024.57-.082.048-.174.105-.269.156-.151.08-.306.136-.403.115h-.002c-.209-.035-.931-.215-1.331-.407-.167-.259-.335-.398-.326-.448.027-.137.04-.247.054-.425.004-.03.005-.058.008-.088zm-.853.69l.035.001c.424.036.65.152.808.284l.076.03.008-.027c.047.03.102.06.162.088.47.159 1.104.308 1.309.353.247.055.645-.192.838-.316.343-.22.783-.04.989.193.137.15.192.247.192.288.316-.11.357.041.508.206.385-.179.412.041.44.137-.122 0-.298.014-.538.04l-.012-.012c-.144-.153-.402-.289-.599-.384-.087-.031-.18-.049-.252-.097-.11-.055-.22-.137-.385-.123-.687.082-.824.315-1.415.178-.577-.134-.737-.254-1.333-.221l.001.026c-.105.016-.2.03-.22.03-.206.012-.722.067-1.153-.1a1.256 1.256 0 0 0-.161-.076l-.005-.002h-.001c-.18-.07-.39-.11-.63-.112h-.026c.218-.11.356-.259.56-.218.22.041.44.22.564.357a.858.858 0 0 0-.178-.288c.128-.09.245-.229.418-.234zm-1.1.545c.15.002.28.026.417.073.018.009.034.018.059.029.288.137.81.164 1.25.137a2.26 2.26 0 0 0 .563-.095c.322.024.514.11.977.216.31.07.502.045.695-.007.193-.053.386-.13.723-.17a.542.542 0 0 1 .188.013c.038.02.075.04.11.061.062.049.214.135.343.189.164.068.59.357.645.425a.1.1 0 0 0 .038.03c.242.314.407.755.396 1.21-.06.46-.426.214-.626.12-.412-.178-.824-.302-1.305-.302-.48 0-1.099.041-1.635.179-.741.206-.961.192-1.29.027-.33-.178-.907-.618-.907-.618v.01c-.007-.007-.012-.012-.014-.01-.042.069-.138.247-.193.33-.027.522-.343 1.346-.934 1.552a.547.547 0 0 1-.467-.041 2.503 2.503 0 0 0-.55-.275c.481.384.729.673.949 1.181.174.43.415 1.017 1.002 1.646.363-.004.725.097.962.346.137.137.357.289.33.426 0 .041-.083.151-.151.234a3.231 3.231 0 0 1-.207.22c-.054.04-.247.192-.288.22-.041.027-.096.095-.137.109-.138.069-.289.014-.426-.055s.027-.082-.124-.192c-.34-.24-.541-.411-.454-.832-.932-.794-2.561-1.26-2.911-2.108-.22-.55-.248-.824-.042-1.058.605-.687.371-1.346.825-1.634.425-.275.783.04.989.33-.124-.509-.55-.633-.55-.674 0-.632.605-1.071 1.21-1.181.218-.041.389-.062.54-.06zm-1.847.534c-.14.196-.231.435-.246.721-.206.028-.673.055-.907.907a3.39 3.39 0 0 1-.214.62c-.103.045-2.946 1.274-5.229 2.542l-.01-.007c-.32.18-.627.363-.919.546l-.125.077-.001.003c-1.136.723-2.04 1.45-2.637 2.112.412-2.679 2.528-4.08 3.53-4.698 2.42-1.489 4.629-2.225 6.758-2.823zm8.037.323c.26-.004.536.06.756.275.59.577.425 1.209.247 1.648.15.179.508.687.288 1.291-.04.138-.343.138-.563.495.55-.316.893-.233 1.017.165.192.618-.234 1.36-.605 1.772 0-.014-.014-.028-.014-.041-.055.206-.123.604-.535 1.044-.206.22-.371.192-.605.137-.215-.054-.322-.142-.543-.276-.036-.207-.102-.482-.102-.59 0-.044-.004-.141-.01-.243.032-.036.066-.074.106-.114 0 0 .178-.247.44-.233.26.014.535-.041.604-.11 0-.48-.55-.494-.357-1.319.013-.04.082-.11.302-.137-.33-.069-.48-.083-.714-.302l-.013-.013c.11-.253.224-.457.301-.605.193-.385.082-.852.082-.852.207-.069.385-.179.413-.247.203-.673-.164-1.322-.605-1.74.036-.003.073-.005.11-.006zm-5.46.925c.01.016.02.033.034.05.179.22.577.495 1.113.673.26.083.467.028.7-.027 1.123-.278 2.304-.346 3.33.155a1.82 1.82 0 0 1-.157 1.068c-.232.465-.533 1.068-.48 2.215-.246.044-1.419.144-1.992.037-.521-.097-1.416-.525-1.62-.69a6.703 6.703 0 0 1-.125-.848 1.37 1.37 0 0 0 .454-.343c-.412.068-.577.04-.825-.097-.235-.13-.642-.533-.87-.82.229-.29.393-.69.335-1.226.037-.05.07-.099.102-.147zm-4.38 1.598c-.09.253.093.654.224.953.508 1.179 2.07 1.29 3.127 2.18a.723.723 0 0 0 .06.388c.083.165.371.413.371.413-.055.054-.027.164-.027.164.204.217.504.243.547.246-.435 1.248-.816 2.626-.451 4.095-.179.244-.368.445-.531.668a.851.851 0 0 1-.444-.31c-.591-.852-1.457-1.416-3.023-1.374-2.349.055-3.283-.907-3.461-2.748-.094-.974-.357-1.922-.888-2.479C7.489 9.014 9.6 7.937 10.268 7.73a2.8 2.8 0 0 0 .2-.073zm3.496.18c.381.442.795.727 1.193.979.082.343.11.577.192 1.03h-.041l-.027.308a2.836 2.836 0 0 0-.62-.113l.001-.003c-.893-1.057-.7-1.47-1.058-2.019.097-.034.225-.094.36-.182zm5.911 1.086c.076.067.178.12.323.154-.327.68.33.912.37 1.17-.143.083-.367.037-.603.025-.115-.006-.229.065-.321.147l.032-.367c.006-.43.09-.809.2-1.13zM15.79 9.947c.024.035.178.131 1.002.352 1.026.275 2.323.12 2.55.09a.378.378 0 0 1-.022.089c0 .343.055.59.096.81.053.308.13.533.163.74l.008-.007c.234 1.367.561 3.133-.267 4.048.041.192.069.467.014.783a3.204 3.204 0 0 1-.151.535 2.29 2.29 0 0 0-.108.352c-1.1.142-1.755.055-2.06-.015.123-.374.407-.754.876-.735-.022-.911-.264-1.223-.511-1.891.395-.883.299-1.665.621-2.848-.247.261-.44 1.209-.604 1.786-.206.838-.563 1.648-1.525 2.294 0 .22-.069.384-.151.494-.179.261-.412.344-.494.77.11-.138.26-.261.26-.22a8.51 8.51 0 0 1-.025.493l.012.001c-.165 1.044-.522 1.525-.742 2.115-.151.426-.096 1.36-.151 1.374-.385.083-.975-.068-1.14-.15.162-1.14.019-2.278.436-3.6l-.015-.006c.16-.554.478-.878.939-1.464-.161-.52-.532-1.64.266-4.182.033-.014.067-.03.105-.049l.206-.137c.04-.028.096-.069.137-.096.069-.042.371-.371.412-.412.096-.097.165-.124.192-.234.055-.206-.247-.412-.37-.55-.018-.019-.03-.034-.043-.05.013-.039.027-.077.042-.114.01-.125.028-.26.042-.367zm.883 7.942c.05.002.174.122.751.158.66.04 1.539-.083 1.772-.138.234-.055.097.11.069.275l-.026.169c-.399.134-1.008.188-1.416.202-.393.013-.846-.012-1.161-.11-.048-.26-.063-.47-.007-.55a.024.024 0 0 1 .018-.006zm2.506.846c-.02.135-.035.223-.058.372-.388.12-.888.122-1.27.135a4.413 4.413 0 0 1-1.012-.07 2.065 2.065 0 0 1-.033-.109 11.343 11.343 0 0 1-.065-.252c.179.034.53.079 1.15.087a4.142 4.142 0 0 0 1.288-.163zm-.106.685c-.069.44-.055 1.786-.014 2.157.014.11.948.522 1.277.77.107.085.259.157.422.222.042.042.116.105.197.203.162.213.052.436-.135.526-.264-.007-.568-.052-1.074-.128-.695-.104-1.129-.101-1.73-.106v-.003c-.152-.275-.056-.728-.056-.728a2.2 2.2 0 0 1-.809-.18l.012-.026c.234-.48.22-.591.151-1.415-.047-.578-.196-.883-.335-1.195.169.016.409.035.857.041a4.567 4.567 0 0 0 1.237-.138zm-5.306 2.084c.243 0 .6.032.676.1v.014c.014.165.165.399.11.522-.027.069-.096-.041-.192-.068.041.26.151.741.316 1.112.11.248.041.426-.33.495-.33.014-.755 0-1.112-.083-.412-.206-.55-.316-.467-.7.068-.275.494-.59.865-.838-.206.014-.426.165-.398-.014.055-.357.206-.33.302-.508-.02-.02.084-.032.23-.032z", "#88CE02"], "framer": ["M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z", "#FFFFFF"], "threedotjs": ["M.38 0a.268.268 0 0 0-.256.332l2.894 11.716a.268.268 0 0 0 .01.04l2.89 11.708a.268.268 0 0 0 .447.128L23.802 7.15a.268.268 0 0 0-.112-.45l-5.784-1.667a.268.268 0 0 0-.123-.035L6.38 1.715a.268.268 0 0 0-.144-.04L.456.01A.268.268 0 0 0 .38 0zm.374.654L5.71 2.08 1.99 5.664zM6.61 2.34l4.864 1.4-3.65 3.515zm-.522.12l1.217 4.926-4.877-1.4zm6.28 1.538l4.878 1.404-3.662 3.53zm-.52.13l1.208 4.9-4.853-1.392zm6.3 1.534l4.947 1.424-3.715 3.574zm-.524.12l1.215 4.926-4.876-1.398zm-15.432.696l4.964 1.424-3.726 3.586zM8.047 8.15l4.877 1.4-3.66 3.527zm-.518.137l1.236 5.017-4.963-1.432zm6.274 1.535l4.965 1.425-3.73 3.586zm-.52.127l1.235 5.012-4.958-1.43zm-9.63 2.438l4.873 1.406-3.656 3.523zm5.854 1.687l4.863 1.403-3.648 3.51zm-.54.04l1.214 4.927-4.875-1.4zm-3.896 4.02l5.037 1.442-3.782 3.638z", "#FFFFFF"], "reactquery": ["M6.9297 13.6875c.164-.0938.375-.0352.4687.1328l.0625.1055c.4805.8515.9805 1.6601 1.5 2.4258.6133.9023 1.3047 1.8164 2.0743 2.7421a.3455.3455 0 0 1-.0391.4844l-.0742.0664c-2.543 2.2227-4.1914 2.664-4.9532 1.332-.746-1.3046-.4765-3.6718.8086-7.1093a.3437.3437 0 0 1 .1524-.1797ZM17.75 16.3008c.1836-.0313.3594.086.3945.2695l.0196.1016c.6289 3.2851.1875 4.9297-1.3243 4.9297-1.4804 0-3.3593-1.4024-5.6484-4.2032a.3271.3271 0 0 1-.0742-.2226c0-.1875.1562-.3399.3437-.3399h.1211a32.9838 32.9838 0 0 0 2.8086-.0976c1.0703-.086 2.1914-.2305 3.3594-.4375zm.871-6.9766a.3528.3528 0 0 1 .4454-.211l.1016.0352c3.2617 1.1094 4.5039 2.332 3.7187 3.6641-.7656 1.3047-2.9922 2.254-6.6836 2.8477-.082.0117-.168-.004-.2383-.047-.168-.0976-.2265-.3085-.125-.4765l.0625-.1054c.504-.8438.957-1.6836 1.3672-2.5235.4766-.9883.9297-2.0508 1.3516-3.1836zM7.797 8.3398c.082-.0117.168.004.2383.047.168.0976.2265.3085.125.4765l-.0625.1054a34.0882 34.0882 0 0 0-1.3672 2.5235c-.4766.9883-.9297 2.0508-1.3516 3.1836a.3528.3528 0 0 1-.4453.211l-.1016-.0352c-3.2617-1.1094-4.5039-2.332-3.7187-3.6641.7656-1.3047 2.9922-2.254 6.6836-2.8477Zm5.2812-3.9843c2.543-2.2227 4.1914-2.664 4.9532-1.332.746 1.3046.4765 3.6718-.8086 7.1093a.3436.3436 0 0 1-.1524.1797c-.164.0938-.375.0352-.4687-.1328l-.0625-.1055c-.4805-.8515-.9805-1.6601-1.5-2.4258-.6133-.9023-1.3047-1.8164-2.0743-2.7421a.3455.3455 0 0 1 .0391-.4844Zm-5.793-2.082c1.4805 0 3.3633 1.4023 5.6485 4.203a.3488.3488 0 0 1 .0781.2188c-.0039.1914-.1562.3438-.3476.3438l-.1172-.004a34.5835 34.5835 0 0 0-2.8086.1016c-1.0742.086-2.1953.2305-3.3633.4375a.343.343 0 0 1-.3945-.2734l-.0196-.0977c-.629-3.2851-.1876-4.9297 1.3242-4.9297Zm2.8711 5.8124h3.6875a.638.638 0 0 1 .5508.3164l1.8477 3.2188a.6437.6437 0 0 1 0 .6289l-1.8477 3.2227a.638.638 0 0 1-.5507.3164h-3.6875c-.2266 0-.4375-.1211-.547-.3164L7.7579 12.25a.6437.6437 0 0 1 0-.629l1.8516-3.2187c.1093-.1953.3203-.3164.5468-.3164Zm3.2305.793a.638.638 0 0 1 .5508.3164l1.3906 2.4258a.6437.6437 0 0 1 0 .6289l-1.3906 2.4297a.638.638 0 0 1-.5508.3164h-2.7734c-.2266 0-.4375-.1211-.5469-.3164L8.672 12.25a.6437.6437 0 0 1 0-.629l1.3945-2.4257c.1094-.1953.3203-.3164.5469-.3164Zm-.4922.8672h-1.789c-.2266 0-.4336.1172-.547.3164l-.8983 1.5586a.6437.6437 0 0 0 0 .6289l.8984 1.5625a.6317.6317 0 0 0 .5469.3164h1.789a.6317.6317 0 0 0 .547-.3164l.8983-1.5625a.6437.6437 0 0 0 0-.629l-.8984-1.5585c-.1133-.1992-.3203-.3164-.5469-.3164Zm-.4765.8281c.2265 0 .4375.1211.5468.3164l.422.7305c.1132.1953.1132.4375 0 .6289l-.422.7344c-.1093.1953-.3203.3164-.5468.3164h-.836a.6317.6317 0 0 1-.5468-.3164l-.422-.7344c-.1132-.1914-.1132-.4336 0-.629l.422-.7304a.6317.6317 0 0 1 .5468-.3164zm-.418.8164a.548.548 0 0 0-.4727.2735c-.0976.168-.0976.375 0 .5468a.5444.5444 0 0 0 .4727.2696.5444.5444 0 0 0 .4727-.2696c.0976-.1718.0976-.3789 0-.5468A.548.548 0 0 0 12 11.3906Zm-4.4219.5469h.9805M18.9805 7.75c.3906-1.8945.4765-3.3438.2226-4.3984-.1484-.629-.4218-1.1368-.8398-1.5078-.4414-.3907-1-.582-1.625-.582-1.0352 0-2.1211.4726-3.2813 1.3671-.4726.3633-.9648.8047-1.4726 1.3164-.043-.0508-.086-.1015-.1367-.1445-1.4454-1.2852-2.6602-2.082-3.6993-2.3906-.6171-.1836-1.1953-.1993-1.7226-.0235-.5586.1875-1.004.5742-1.3164 1.1172-.5156.8945-.6524 2.0742-.461 3.5274.0782.5898.2149 1.2343.4024 1.9335a1.1187 1.1187 0 0 0-.2149.047C3.008 8.621 1.711 9.2694.9258 10.0155c-.4649.4414-.7695.9375-.8828 1.4805-.1133.5781 0 1.1562.3125 1.6992.5156.8945 1.4648 1.5977 2.8164 2.1563.543.2226 1.1562.4257 1.8437.6093a1.0227 1.0227 0 0 0-.0703.2266c-.3906 1.8906-.4765 3.3438-.2226 4.3945.1484.629.4257 1.1407.8398 1.5078.4414.3907 1 .582 1.625.582 1.0352 0 2.121-.4726 3.2813-1.3632.4765-.3711.9726-.8164 1.4882-1.336a1.2 1.2 0 0 0 .1953.2266c1.4454 1.2852 2.6602 2.082 3.6993 2.3906.6172.1836 1.1953.1993 1.7226.0235.5586-.1875 1.004-.5742 1.3164-1.1172.5157-.8945.6524-2.0742.461-3.5273-.082-.6133-.2227-1.2813-.4258-2.0118a1.2248 1.2248 0 0 0 .2383-.0468c1.828-.6094 3.125-1.2578 3.9101-2.004.4649-.4413.7696-.9374.8828-1.4804.1133-.5781 0-1.1563-.3125-1.6992-.5156-.8946-1.4648-1.5977-2.8164-2.1563-.5586-.2304-1.1953-.4414-1.9062-.625a.8647.8647 0 0 0 .0586-.1953z", "#FF4154"], "nodedotjs": ["M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z M19.099,13.993 c0-1.9-1.284-2.406-3.987-2.763c-2.731-0.361-3.009-0.548-3.009-1.187c0-0.528,0.235-1.233,2.258-1.233 c1.807,0,2.473,0.389,2.747,1.607c0.024,0.115,0.129,0.199,0.247,0.199h1.141c0.071,0,0.138-0.031,0.186-0.081 c0.048-0.054,0.074-0.123,0.067-0.196c-0.177-2.098-1.571-3.076-4.388-3.076c-2.508,0-4.004,1.058-4.004,2.833 c0,1.925,1.488,2.457,3.895,2.695c2.88,0.282,3.103,0.703,3.103,1.269c0,0.983-0.789,1.402-2.642,1.402 c-2.327,0-2.839-0.584-3.011-1.742c-0.02-0.124-0.126-0.215-0.253-0.215h-1.137c-0.141,0-0.254,0.112-0.254,0.253 c0,1.482,0.806,3.248,4.655,3.248C17.501,17.007,19.099,15.91,19.099,13.993z", "#5FA04E"], "express": ["M24 18.588a1.529 1.529 0 01-1.895-.72l-3.45-4.771-.5-.667-4.003 5.444a1.466 1.466 0 01-1.802.708l5.158-6.92-4.798-6.251a1.595 1.595 0 011.9.666l3.576 4.83 3.596-4.81a1.435 1.435 0 011.788-.668L21.708 7.9l-2.522 3.283a.666.666 0 000 .994l4.804 6.412zM.002 11.576l.42-2.075c1.154-4.103 5.858-5.81 9.094-3.27 1.895 1.489 2.368 3.597 2.275 5.973H1.116C.943 16.447 4.005 19.009 7.92 17.7a4.078 4.078 0 002.582-2.876c.207-.666.548-.78 1.174-.588a5.417 5.417 0 01-2.589 3.957 6.272 6.272 0 01-7.306-.933 6.575 6.575 0 01-1.64-3.858c0-.235-.08-.455-.134-.666A88.33 88.33 0 010 11.577zm1.127-.286h9.654c-.06-3.076-2.001-5.258-4.59-5.278-2.882-.04-4.944 2.094-5.071 5.264z", "#FFFFFF"], "socketdotio": ["M11.9362.0137a12.1694 12.1694 0 00-2.9748.378C4.2816 1.5547.5678 5.7944.0918 10.6012c-.59 4.5488 1.7079 9.2856 5.6437 11.6345 3.8608 2.4179 9.0926 2.3199 12.8734-.223 3.3969-2.206 5.5118-6.2277 5.3858-10.2845-.058-4.0159-2.31-7.9167-5.7588-9.9796C16.354.5876 14.1431.0047 11.9362.0137zm-.063 1.696c4.9448-.007 9.7886 3.8137 10.2815 8.9245.945 5.6597-3.7528 11.4125-9.4875 11.5795-5.4538.544-10.7245-4.0798-10.8795-9.5566-.407-4.4338 2.5159-8.8346 6.6977-10.2995a9.1126 9.1126 0 013.3878-.647zm5.0908 3.2248c-2.6869 2.0849-5.2598 4.3078-7.8886 6.4567 1.2029.017 2.4118.016 3.6208.01 1.41-2.165 2.8589-4.3008 4.2678-6.4667zm-5.6647 7.6536c-1.41 2.166-2.86 4.3088-4.2699 6.4737 2.693-2.0799 5.2548-4.3198 7.9017-6.4557a255.4132 255.4132 0 00-3.6318-.018z", "#FFFFFF"], "jsonwebtokens": ["M10.2 0v6.456L12 8.928l1.8-2.472V0zm3.6 6.456v3.072l2.904-.96L20.52 3.36l-2.928-2.136zm2.904 2.112l-1.8 2.496 2.928.936 6.144-1.992-1.128-3.432zM17.832 12l-2.928.936 1.8 2.496 6.144 1.992 1.128-3.432zm-1.128 3.432l-2.904-.96v3.072l3.792 5.232 2.928-2.136zM13.8 17.544L12 15.072l-1.8 2.472V24h3.6zm-3.6 0v-3.072l-2.904.96L3.48 20.64l2.928 2.136zm-2.904-2.112l1.8-2.496L6.168 12 .024 13.992l1.128 3.432zM6.168 12l2.928-.936-1.8-2.496-6.144-1.992-1.128 3.432zm1.128-3.432l2.904.96V6.456L6.408 1.224 3.48 3.36Z", "#D63AFF"], "prisma": ["M21.8068 18.2848L13.5528.7565c-.207-.4382-.639-.7273-1.1286-.7541-.5023-.0293-.9523.213-1.2062.6253L2.266 15.1271c-.2773.4518-.2718 1.0091.0158 1.4555l4.3759 6.7786c.2608.4046.7127.6388 1.1823.6388.1332 0 .267-.0188.3987-.0577l12.7019-3.7568c.3891-.1151.7072-.3904.8737-.7553s.1633-.7828-.0075-1.1454zm-1.8481.7519L9.1814 22.2242c-.3292.0975-.6448-.1873-.5756-.5194l3.8501-18.4386c.072-.3448.5486-.3996.699-.0803l7.1288 15.138c.1344.2856-.019.6224-.325.7128z", "#7C8CF8"], "postgresql": ["M23.5594 14.7228a.5269.5269 0 0 0-.0563-.1191c-.139-.2632-.4768-.3418-1.0074-.2321-1.6533.3411-2.2935.1312-2.5256-.0191 1.342-2.0482 2.445-4.522 3.0411-6.8297.2714-1.0507.7982-3.5237.1222-4.7316a1.5641 1.5641 0 0 0-.1509-.235C21.6931.9086 19.8007.0248 17.5099.0005c-1.4947-.0158-2.7705.3461-3.1161.4794a9.449 9.449 0 0 0-.5159-.0816 8.044 8.044 0 0 0-1.3114-.1278c-1.1822-.0184-2.2038.2642-3.0498.8406-.8573-.3211-4.7888-1.645-7.2219.0788C.9359 2.1526.3086 3.8733.4302 6.3043c.0409.818.5069 3.334 1.2423 5.7436.4598 1.5065.9387 2.7019 1.4334 3.582.553.9942 1.1259 1.5933 1.7143 1.7895.4474.1491 1.1327.1441 1.8581-.7279.8012-.9635 1.5903-1.8258 1.9446-2.2069.4351.2355.9064.3625 1.39.3772a.0569.0569 0 0 0 .0004.0041 11.0312 11.0312 0 0 0-.2472.3054c-.3389.4302-.4094.5197-1.5002.7443-.3102.064-1.1344.2339-1.1464.8115-.0025.1224.0329.2309.0919.3268.2269.4231.9216.6097 1.015.6331 1.3345.3335 2.5044.092 3.3714-.6787-.017 2.231.0775 4.4174.3454 5.0874.2212.5529.7618 1.9045 2.4692 1.9043.2505 0 .5263-.0291.8296-.0941 1.7819-.3821 2.5557-1.1696 2.855-2.9059.1503-.8707.4016-2.8753.5388-4.1012.0169-.0703.0357-.1207.057-.1362.0007-.0005.0697-.0471.4272.0307a.3673.3673 0 0 0 .0443.0068l.2539.0223.0149.001c.8468.0384 1.9114-.1426 2.5312-.4308.6438-.2988 1.8057-1.0323 1.5951-1.6698zM2.371 11.8765c-.7435-2.4358-1.1779-4.8851-1.2123-5.5719-.1086-2.1714.4171-3.6829 1.5623-4.4927 1.8367-1.2986 4.8398-.5408 6.108-.13-.0032.0032-.0066.0061-.0098.0094-2.0238 2.044-1.9758 5.536-1.9708 5.7495-.0002.0823.0066.1989.0162.3593.0348.5873.0996 1.6804-.0735 2.9184-.1609 1.1504.1937 2.2764.9728 3.0892.0806.0841.1648.1631.2518.2374-.3468.3714-1.1004 1.1926-1.9025 2.1576-.5677.6825-.9597.5517-1.0886.5087-.3919-.1307-.813-.5871-1.2381-1.3223-.4796-.839-.9635-2.0317-1.4155-3.5126zm6.0072 5.0871c-.1711-.0428-.3271-.1132-.4322-.1772.0889-.0394.2374-.0902.4833-.1409 1.2833-.2641 1.4815-.4506 1.9143-1.0002.0992-.126.2116-.2687.3673-.4426a.3549.3549 0 0 0 .0737-.1298c.1708-.1513.2724-.1099.4369-.0417.156.0646.3078.26.3695.4752.0291.1016.0619.2945-.0452.4444-.9043 1.2658-2.2216 1.2494-3.1676 1.0128zm2.094-3.988-.0525.141c-.133.3566-.2567.6881-.3334 1.003-.6674-.0021-1.3168-.2872-1.8105-.8024-.6279-.6551-.9131-1.5664-.7825-2.5004.1828-1.3079.1153-2.4468.079-3.0586-.005-.0857-.0095-.1607-.0122-.2199.2957-.2621 1.6659-.9962 2.6429-.7724.4459.1022.7176.4057.8305.928.5846 2.7038.0774 3.8307-.3302 4.7363-.084.1866-.1633.3629-.2311.5454zm7.3637 4.5725c-.0169.1768-.0358.376-.0618.5959l-.146.4383a.3547.3547 0 0 0-.0182.1077c-.0059.4747-.054.6489-.115.8693-.0634.2292-.1353.4891-.1794 1.0575-.11 1.4143-.8782 2.2267-2.4172 2.5565-1.5155.3251-1.7843-.4968-2.0212-1.2217a6.5824 6.5824 0 0 0-.0769-.2266c-.2154-.5858-.1911-1.4119-.1574-2.5551.0165-.5612-.0249-1.9013-.3302-2.6462.0044-.2932.0106-.5909.019-.8918a.3529.3529 0 0 0-.0153-.1126 1.4927 1.4927 0 0 0-.0439-.208c-.1226-.4283-.4213-.7866-.7797-.9351-.1424-.059-.4038-.1672-.7178-.0869.067-.276.1831-.5875.309-.9249l.0529-.142c.0595-.16.134-.3257.213-.5012.4265-.9476 1.0106-2.2453.3766-5.1772-.2374-1.0981-1.0304-1.6343-2.2324-1.5098-.7207.0746-1.3799.3654-1.7088.5321a5.6716 5.6716 0 0 0-.1958.1041c.0918-1.1064.4386-3.1741 1.7357-4.4823a4.0306 4.0306 0 0 1 .3033-.276.3532.3532 0 0 0 .1447-.0644c.7524-.5706 1.6945-.8506 2.802-.8325.4091.0067.8017.0339 1.1742.081 1.939.3544 3.2439 1.4468 4.0359 2.3827.8143.9623 1.2552 1.9315 1.4312 2.4543-1.3232-.1346-2.2234.1268-2.6797.779-.9926 1.4189.543 4.1729 1.2811 5.4964.1353.2426.2522.4522.2889.5413.2403.5825.5515.9713.7787 1.2552.0696.087.1372.1714.1885.245-.4008.1155-1.1208.3825-1.0552 1.717-.0123.1563-.0423.4469-.0834.8148-.0461.2077-.0702.4603-.0994.7662zm.8905-1.6211c-.0405-.8316.2691-.9185.5967-1.0105a2.8566 2.8566 0 0 0 .135-.0406 1.202 1.202 0 0 0 .1342.103c.5703.3765 1.5823.4213 3.0068.1344-.2016.1769-.5189.3994-.9533.6011-.4098.1903-1.0957.333-1.7473.3636-.7197.0336-1.0859-.0807-1.1721-.151zm.5695-9.2712c-.0059.3508-.0542.6692-.1054 1.0017-.055.3576-.112.7274-.1264 1.1762-.0142.4368.0404.8909.0932 1.3301.1066.887.216 1.8003-.2075 2.7014a3.5272 3.5272 0 0 1-.1876-.3856c-.0527-.1276-.1669-.3326-.3251-.6162-.6156-1.1041-2.0574-3.6896-1.3193-4.7446.3795-.5427 1.3408-.5661 2.1781-.463zm.2284 7.0137a12.3762 12.3762 0 0 0-.0853-.1074l-.0355-.0444c.7262-1.1995.5842-2.3862.4578-3.4385-.0519-.4318-.1009-.8396-.0885-1.2226.0129-.4061.0666-.7543.1185-1.0911.0639-.415.1288-.8443.1109-1.3505.0134-.0531.0188-.1158.0118-.1902-.0457-.4855-.5999-1.938-1.7294-3.253-.6076-.7073-1.4896-1.4972-2.6889-2.0395.5251-.1066 1.2328-.2035 2.0244-.1859 2.0515.0456 3.6746.8135 4.8242 2.2824a.908.908 0 0 1 .0667.1002c.7231 1.3556-.2762 6.2751-2.9867 10.5405zm-8.8166-6.1162c-.025.1794-.3089.4225-.6211.4225a.5821.5821 0 0 1-.0809-.0056c-.1873-.026-.3765-.144-.5059-.3156-.0458-.0605-.1203-.178-.1055-.2844.0055-.0401.0261-.0985.0925-.1488.1182-.0894.3518-.1226.6096-.0867.3163.0441.6426.1938.6113.4186zm7.9305-.4114c.0111.0792-.049.201-.1531.3102-.0683.0717-.212.1961-.4079.2232a.5456.5456 0 0 1-.075.0052c-.2935 0-.5414-.2344-.5607-.3717-.024-.1765.2641-.3106.5611-.352.297-.0414.6111.0088.6356.1851z", "#4F86D9"], "mongodb": ["M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z", "#47A248"], "redis": ["M22.71 13.145c-1.66 2.092-3.452 4.483-7.038 4.483-3.203 0-4.397-2.825-4.48-5.12.701 1.484 2.073 2.685 4.214 2.63 4.117-.133 6.94-3.852 6.94-7.239 0-4.05-3.022-6.972-8.268-6.972-3.752 0-8.4 1.428-11.455 3.685C2.59 6.937 3.885 9.958 4.35 9.626c2.648-1.904 4.748-3.13 6.784-3.744C8.12 9.244.886 17.05 0 18.425c.1 1.261 1.66 4.648 2.424 4.648.232 0 .431-.133.664-.365a100.49 100.49 0 0 0 5.54-6.765c.222 3.104 1.748 6.898 6.014 6.898 3.819 0 7.604-2.756 9.33-8.965.2-.764-.73-1.361-1.261-.73zm-4.349-5.013c0 1.959-1.926 2.922-3.685 2.922-.941 0-1.664-.247-2.235-.568 1.051-1.592 2.092-3.225 3.21-4.973 1.972.334 2.71 1.43 2.71 2.619z", "#FF4438"], "whatsapp": ["M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z", "#25D366"], "git": ["M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76c.645-.215 1.379-.07 1.889.441.516.515.658 1.258.438 1.9l2.658 2.66c.645-.223 1.387-.078 1.9.435.721.72.721 1.884 0 2.604-.719.719-1.881.719-2.6 0-.539-.541-.674-1.337-.404-1.996L12.86 8.955v6.525c.176.086.342.203.488.348.713.721.713 1.883 0 2.6-.719.721-1.889.721-2.609 0-.719-.719-.719-1.879 0-2.598.182-.18.387-.316.605-.406V8.835c-.217-.091-.424-.222-.6-.401-.545-.545-.676-1.342-.396-2.009L7.636 3.7.45 10.881c-.6.605-.6 1.584 0 2.189l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.187", "#F05032"], "github": ["M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12", "#FFFFFF"], "postman": ["M13.527.099C6.955-.744.942 3.9.099 10.473c-.843 6.572 3.8 12.584 10.373 13.428 6.573.843 12.587-3.801 13.428-10.374C24.744 6.955 20.101.943 13.527.099zm2.471 7.485a.855.855 0 0 0-.593.25l-4.453 4.453-.307-.307-.643-.643c4.389-4.376 5.18-4.418 5.996-3.753zm-4.863 4.861l4.44-4.44a.62.62 0 1 1 .847.903l-4.699 4.125-.588-.588zm.33.694l-1.1.238a.06.06 0 0 1-.067-.032.06.06 0 0 1 .01-.073l.645-.645.512.512zm-2.803-.459l1.172-1.172.879.878-1.979.426a.074.074 0 0 1-.085-.039.072.072 0 0 1 .013-.093zm-3.646 6.058a.076.076 0 0 1-.069-.083.077.077 0 0 1 .022-.046h.002l.946-.946 1.222 1.222-2.123-.147zm2.425-1.256a.228.228 0 0 0-.117.256l.203.865a.125.125 0 0 1-.211.117h-.003l-.934-.934-.294-.295 3.762-3.758 1.82-.393.874.874c-1.255 1.102-2.971 2.201-5.1 3.268zm5.279-3.428h-.002l-.839-.839 4.699-4.125a.952.952 0 0 0 .119-.127c-.148 1.345-2.029 3.245-3.977 5.091zm3.657-6.46l-.003-.002a1.822 1.822 0 0 1 2.459-2.684l-1.61 1.613a.119.119 0 0 0 0 .169l1.247 1.247a1.817 1.817 0 0 1-2.093-.343zm2.578 0a1.714 1.714 0 0 1-.271.218h-.001l-1.207-1.207 1.533-1.533c.661.72.637 1.832-.054 2.522zM18.855 6.05a.143.143 0 0 0-.053.157.416.416 0 0 1-.053.45.14.14 0 0 0 .023.197.141.141 0 0 0 .084.03.14.14 0 0 0 .106-.05.691.691 0 0 0 .087-.751.138.138 0 0 0-.194-.033z", "#FF6C37"], "vercel": ["M24 22.525H0l12-21.05 12 21.05z", "#FFFFFF"], "render": ["M18.263.007c-3.121-.147-5.744 2.109-6.192 5.082-.018.138-.045.272-.067.405-.696 3.703-3.936 6.507-7.827 6.507-1.388 0-2.691-.356-3.825-.979a.2024.2024 0 0 0-.302.178V24H12v-8.999c0-1.656 1.338-3 2.987-3h2.988c3.382 0 6.103-2.817 5.97-6.244-.12-3.084-2.61-5.603-5.682-5.75", "#46E3B7"], "linux": ["M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.391.778 1.113 1.132 1.884 1.071.771-.06 1.592-.536 2.257-1.306.631-.765 1.683-1.084 2.378-1.503.348-.199.629-.469.649-.853.023-.4-.2-.811-.714-1.376v-.097l-.003-.003c-.17-.2-.25-.535-.338-.926-.085-.401-.182-.786-.492-1.046h-.003c-.059-.054-.123-.067-.188-.135a.357.357 0 00-.19-.064c.431-1.278.264-2.55-.173-3.694-.533-1.41-1.465-2.638-2.175-3.483-.796-1.005-1.576-1.957-1.56-3.368.026-2.152.236-6.133-3.544-6.139zm.529 3.405h.013c.213 0 .396.062.584.198.19.135.33.332.438.533.105.259.158.459.166.724 0-.02.006-.04.006-.06v.105a.086.086 0 01-.004-.021l-.004-.024a1.807 1.807 0 01-.15.706.953.953 0 01-.213.335.71.71 0 00-.088-.042c-.104-.045-.198-.064-.284-.133a1.312 1.312 0 00-.22-.066c.05-.06.146-.133.183-.198.053-.128.082-.264.088-.402v-.02a1.21 1.21 0 00-.061-.4c-.045-.134-.101-.2-.183-.333-.084-.066-.167-.132-.267-.132h-.016c-.093 0-.176.03-.262.132a.8.8 0 00-.205.334 1.18 1.18 0 00-.09.4v.019c.002.089.008.179.02.267-.193-.067-.438-.135-.607-.202a1.635 1.635 0 01-.018-.2v-.02a1.772 1.772 0 01.15-.768c.082-.22.232-.406.43-.533a.985.985 0 01.594-.2zm-2.962.059h.036c.142 0 .27.048.399.135.146.129.264.288.344.465.09.199.14.4.153.667v.004c.007.134.006.2-.002.266v.08c-.03.007-.056.018-.083.024-.152.055-.274.135-.393.2.012-.09.013-.18.003-.267v-.015c-.012-.133-.04-.2-.082-.333a.613.613 0 00-.166-.267.248.248 0 00-.183-.064h-.021c-.071.006-.13.04-.186.132a.552.552 0 00-.12.27.944.944 0 00-.023.33v.015c.012.135.037.2.08.334.046.134.098.2.166.268.01.009.02.018.034.024-.07.057-.117.07-.176.136a.304.304 0 01-.131.068 2.62 2.62 0 01-.275-.402 1.772 1.772 0 01-.155-.667 1.759 1.759 0 01.08-.668 1.43 1.43 0 01.283-.535c.128-.133.26-.2.418-.2zm1.37 1.706c.332 0 .733.065 1.216.399.293.2.523.269 1.052.468h.003c.255.136.405.266.478.399v-.131a.571.571 0 01.016.47c-.123.31-.516.643-1.063.842v.002c-.268.135-.501.333-.775.465-.276.135-.588.292-1.012.267a1.139 1.139 0 01-.448-.067 3.566 3.566 0 01-.322-.198c-.195-.135-.363-.332-.612-.465v-.005h-.005c-.4-.246-.616-.512-.686-.71-.07-.268-.005-.47.193-.6.224-.135.38-.271.483-.336.104-.074.143-.102.176-.131h.002v-.003c.169-.202.436-.47.839-.601.139-.036.294-.065.466-.065zm2.8 2.142c.358 1.417 1.196 3.475 1.735 4.473.286.534.855 1.659 1.102 3.024.156-.005.33.018.513.064.646-1.671-.546-3.467-1.089-3.966-.22-.2-.232-.335-.123-.335.59.534 1.365 1.572 1.646 2.757.13.535.16 1.104.021 1.67.067.028.135.06.205.067 1.032.534 1.413.938 1.23 1.537v-.043c-.06-.003-.12 0-.18 0h-.016c.151-.467-.182-.825-1.065-1.224-.915-.4-1.646-.336-1.77.465-.008.043-.013.066-.018.135-.068.023-.139.053-.209.064-.43.268-.662.669-.793 1.187-.13.533-.17 1.156-.205 1.869v.003c-.02.334-.17.838-.319 1.35-1.5 1.072-3.58 1.538-5.348.334a2.645 2.645 0 00-.402-.533 1.45 1.45 0 00-.275-.333c.182 0 .338-.03.465-.067a.615.615 0 00.314-.334c.108-.267 0-.697-.345-1.163-.345-.467-.931-.995-1.788-1.521-.63-.4-.986-.87-1.15-1.396-.165-.534-.143-1.085-.015-1.645.245-1.07.873-2.11 1.274-2.763.107-.065.037.135-.408.974-.396.751-1.14 2.497-.122 3.854a8.123 8.123 0 01.647-2.876c.564-1.278 1.743-3.504 1.836-5.268.048.036.217.135.289.202.218.133.38.333.59.465.21.201.477.335.876.335.039.003.075.006.11.006.412 0 .73-.134.997-.268.29-.134.52-.334.74-.4h.005c.467-.135.835-.402 1.044-.7zm2.185 8.958c.037.6.343 1.245.882 1.377.588.134 1.434-.333 1.791-.765l.211-.01c.315-.007.577.01.847.268l.003.003c.208.199.305.53.391.876.085.4.154.78.409 1.066.486.527.645.906.636 1.14l.003-.007v.018l-.003-.012c-.015.262-.185.396-.498.595-.63.401-1.746.712-2.457 1.57-.618.737-1.37 1.14-2.036 1.191-.664.053-1.237-.2-1.574-.898l-.005-.003c-.21-.4-.12-1.025.056-1.69.176-.668.428-1.344.463-1.897.037-.714.076-1.335.195-1.814.12-.465.308-.797.641-.984l.045-.022zm-10.814.049h.01c.053 0 .105.005.157.014.376.055.706.333 1.023.752l.91 1.664.003.003c.243.533.754 1.064 1.189 1.637.434.598.77 1.131.729 1.57v.006c-.057.744-.48 1.148-1.125 1.294-.645.135-1.52.002-2.395-.464-.968-.536-2.118-.469-2.857-.602-.369-.066-.61-.2-.723-.4-.11-.2-.113-.602.123-1.23v-.004l.002-.003c.117-.334.03-.752-.027-1.118-.055-.401-.083-.71.043-.94.16-.334.396-.4.69-.533.294-.135.64-.202.915-.47h.002v-.002c.256-.268.445-.601.668-.838.19-.201.38-.336.663-.336zm7.159-9.074c-.435.201-.945.535-1.488.535-.542 0-.97-.267-1.28-.466-.154-.134-.28-.268-.373-.335-.164-.134-.144-.333-.074-.333.109.016.129.134.199.2.096.066.215.2.36.333.292.2.68.467 1.167.467.485 0 1.053-.267 1.398-.466.195-.135.445-.334.648-.467.156-.136.149-.267.279-.267.128.016.034.134-.147.332a8.097 8.097 0 01-.69.468zm-1.082-1.583V5.64c-.006-.02.013-.042.029-.05.074-.043.18-.027.26.004.063 0 .16.067.15.135-.006.049-.085.066-.135.066-.055 0-.092-.043-.141-.068-.052-.018-.146-.008-.163-.065zm-.551 0c-.02.058-.113.049-.166.066-.047.025-.086.068-.14.068-.05 0-.13-.02-.136-.068-.01-.066.088-.133.15-.133.08-.031.184-.047.259-.005.019.009.036.03.03.05v.02h.003z", "#FCC624"], "figma": ["M15.852 8.981h-4.588V0h4.588c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.491-4.49 4.491zM12.735 7.51h3.117c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-3.117V7.51zm0 1.471H8.148c-2.476 0-4.49-2.014-4.49-4.49S5.672 0 8.148 0h4.588v8.981zm-4.587-7.51c-1.665 0-3.019 1.355-3.019 3.019s1.354 3.02 3.019 3.02h3.117V1.471H8.148zm4.587 15.019H8.148c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h4.588v8.98zM8.148 8.981c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h3.117V8.981H8.148zM8.172 24c-2.489 0-4.515-2.014-4.515-4.49s2.014-4.49 4.49-4.49h4.588v4.441c0 2.503-2.047 4.539-4.563 4.539zm-.024-7.51a3.023 3.023 0 0 0-3.019 3.019c0 1.665 1.365 3.019 3.044 3.019 1.705 0 3.093-1.376 3.093-3.068v-2.97H8.148zm7.704 0h-.098c-2.476 0-4.49-2.014-4.49-4.49s2.014-4.49 4.49-4.49h.098c2.476 0 4.49 2.014 4.49 4.49s-2.014 4.49-4.49 4.49zm-.097-7.509c-1.665 0-3.019 1.355-3.019 3.019s1.355 3.019 3.019 3.019h.098c1.665 0 3.019-1.355 3.019-3.019s-1.355-3.019-3.019-3.019h-.098z", "#F24E1E"], "anthropic": ["M17.3041 3.541h-3.6718l6.696 16.918H24Zm-10.6082 0L0 20.459h3.7442l1.3693-3.5527h7.0052l1.3693 3.5528h3.7442L10.5363 3.5409Zm-.3712 10.2232 2.2914-5.9456 2.2914 5.9456Z", "#D97757"], "githubcopilot": ["M23.922 16.997C23.061 18.492 18.063 22.02 12 22.02 5.937 22.02.939 18.492.078 16.997A.641.641 0 0 1 0 16.741v-2.869a.883.883 0 0 1 .053-.22c.372-.935 1.347-2.292 2.605-2.656.167-.429.414-1.055.644-1.517a10.098 10.098 0 0 1-.052-1.086c0-1.331.282-2.499 1.132-3.368.397-.406.89-.717 1.474-.952C7.255 2.937 9.248 1.98 11.978 1.98c2.731 0 4.767.957 6.166 2.093.584.235 1.077.546 1.474.952.85.869 1.132 2.037 1.132 3.368 0 .368-.014.733-.052 1.086.23.462.477 1.088.644 1.517 1.258.364 2.233 1.721 2.605 2.656a.841.841 0 0 1 .053.22v2.869a.641.641 0 0 1-.078.256Zm-11.75-5.992h-.344a4.359 4.359 0 0 1-.355.508c-.77.947-1.918 1.492-3.508 1.492-1.725 0-2.989-.359-3.782-1.259a2.137 2.137 0 0 1-.085-.104L4 11.746v6.585c1.435.779 4.514 2.179 8 2.179 3.486 0 6.565-1.4 8-2.179v-6.585l-.098-.104s-.033.045-.085.104c-.793.9-2.057 1.259-3.782 1.259-1.59 0-2.738-.545-3.508-1.492a4.359 4.359 0 0 1-.355-.508Zm2.328 3.25c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm-5 0c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm3.313-6.185c.136 1.057.403 1.913.878 2.497.442.544 1.134.938 2.344.938 1.573 0 2.292-.337 2.657-.751.384-.435.558-1.15.558-2.361 0-1.14-.243-1.847-.705-2.319-.477-.488-1.319-.862-2.824-1.025-1.487-.161-2.192.138-2.533.529-.269.307-.437.808-.438 1.578v.021c0 .265.021.562.063.893Zm-1.626 0c.042-.331.063-.628.063-.894v-.02c-.001-.77-.169-1.271-.438-1.578-.341-.391-1.046-.69-2.533-.529-1.505.163-2.347.537-2.824 1.025-.462.472-.705 1.179-.705 2.319 0 1.211.175 1.926.558 2.361.365.414 1.084.751 2.657.751 1.21 0 1.902-.394 2.344-.938.475-.584.742-1.44.878-2.497Z", "#FFFFFF"], "googlegemini": ["M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81", "#8E75B2"]};
  const iconOf = {
    TypeScript: "typescript", JavaScript: "javascript", Python: "python", HTML5: "html5", CSS3: "css3",
    "Next.js": "nextdotjs", React: "react", Tailwind: "tailwindcss", GSAP: "greensock", "Framer Motion": "framer", "Three.js": "threedotjs", "React Query": "reactquery",
    "Node.js": "nodedotjs", Express: "express", "Socket.io": "socketdotio", JWT: "jsonwebtokens", Prisma: "prisma",
    PostgreSQL: "postgresql", MongoDB: "mongodb", Redis: "redis", "WhatsApp API": "whatsapp",
    Git: "git", GitHub: "github", Postman: "postman", Vercel: "vercel", Render: "render", Linux: "linux", Figma: "figma",
    Claude: "anthropic", ChatGPT: "openai", Copilot: "githubcopilot",
  };
  const short = { Lenis: "Le", "REST APIs": "API", Webhooks: "WH", "OAuth 2.0": "OA", Nodemailer: "NM", Antigravity: "AG", "v0.dev": "v0" };
  const glyph = (name) => {
    const ic = BI[iconOf[name]];
    if (ic) return `<g transform="translate(13 13) scale(.83)"><path d="${ic[0]}" fill="${ic[1] === "#FFFFFF" ? C.text : ic[1]}"/></g>`;
    return `<text class="mono" x="23" y="27" font-size="12" font-weight="700" text-anchor="middle" fill="${C.accentSoft}">${short[name] || name.slice(0, 2)}</text>`;
  };
  const icon = (x, y, name) => `<g transform="translate(${x} ${y})"><rect width="46" height="46" rx="13" fill="${hair(0.05)}" stroke="${hair(0.13)}"/>${glyph(name)}<text class="mono" x="23" y="62" font-size="10" text-anchor="middle" fill="${C.muted}">${esc(name)}</text></g>`;
  const A = C.accent;
  const draw = (d, delay = 0.8) => `<path d="${d}" fill="none" stroke="${A}" stroke-width="2" stroke-linecap="round" pathLength="100" class="draw" style="animation-delay:${delay}s"/>`;
  const dot = (d, dur, begin, col = C.accentPale) => `<circle r="4.5" fill="${col}" opacity="0"><set attributeName="opacity" to="1" begin="${begin}s" fill="freeze"/><animateMotion path="${d}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`;
  const pill = (x, y, w, label, hot) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="${hot ? rgba(A, 0.16) : hair(0.05)}" stroke="${hot ? A : hair(0.16)}"/><text class="mono" x="${x + w / 2}" y="${y + 17}" font-size="10.5" text-anchor="middle" fill="${hot ? A : C.text}">${label}</text>`;
  // Each animation illustrates what that group of tools actually does (with a caption).
  const cap = (w, ah, text) => `<text class="mono" x="0" y="${ah - 3}" font-size="10" fill="${C.dim}">${esc(text)}</text>`;
  const rich = (rows, x, y, lh, start) => {
    let t = start, out = "";
    rows.forEach((row, i) => {
      const len = row.reduce((n, [tx]) => n + tx.length, 0);
      const wpx = Math.round(len * 6.95) + 8, dur = Math.max(0.5, len * 0.045), id = `rc${typedN++}`;
      out += `<clipPath id="${id}"><rect x="${x - 2}" y="${y + i * lh - 14}" width="0" height="20"><animate attributeName="width" from="0" to="${wpx}" dur="${dur.toFixed(2)}s" begin="${t.toFixed(2)}s" fill="freeze"/></rect></clipPath><g clip-path="url(#${id})"><text class="mono" x="${x}" y="${y + i * lh}" font-size="11.5" xml:space="preserve">${row.map(([tx, c]) => `<tspan fill="${c}">${esc(tx)}</tspan>`).join("")}</text></g>`;
      t += dur;
    });
    return out;
  };
  const check = (cx, cy, delay) => `<g transform="translate(${cx} ${cy})"><circle r="9" fill="${rgba(A, 0.16)}" stroke="${A}"/><path d="M-4 0 L-1 3.2 L4.5 -3" fill="none" stroke="${A}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" pathLength="100" class="draw" style="animation-delay:${delay}s"/></g>`;
  const arts = {
    // Frontend: a cursor clicks Subscribe, the cards re-render and a toast confirms
    ui: (w, ah) => { const ch = ah - 18, bx = w - 112; const cur = `M${w * 0.42} ${ch - 24} L${bx + 40} 50`; return `<rect x="0" y="0" width="${w}" height="${ch}" rx="12" fill="${hair(0.03)}" stroke="${hair(0.12)}"/>${[14, 26, 38].map((x) => `<circle cx="${x}" cy="12" r="3" fill="${hair(0.3)}"/>`).join("")}<rect x="60" y="6" width="${w * 0.36}" height="12" rx="6" fill="${hair(0.07)}"/>
      <rect x="14" y="34" width="${w * 0.3}" height="9" rx="4.5" fill="${hair(0.22)}"/><rect x="14" y="50" width="${w * 0.2}" height="7" rx="3.5" fill="${hair(0.12)}"/>
      <rect x="${bx}" y="32" width="98" height="26" rx="13" fill="${rgba(A, 0.16)}" stroke="${A}"/><text class="mono" x="${bx + 49}" y="49" font-size="10.5" text-anchor="middle" fill="${A}">Subscribe</text>
      <rect x="${bx}" y="32" width="98" height="26" rx="13" fill="${A}" opacity="0"><animate attributeName="opacity" values="0;0;.55;0;0" keyTimes="0;.4;.43;.52;1" dur="6s" repeatCount="indefinite"/></rect>
      ${[0, 1, 2].map((k) => `<rect x="${14 + k * ((w - 28 - 16) / 3 + 8)}" y="72" width="${(w - 28 - 16) / 3}" height="${ch - 72 - 12}" rx="9" fill="${rgba(A, 0.08)}" stroke="${rgba(A, 0.3)}"><animate attributeName="opacity" values="1;1;.2;1;1" keyTimes="0;.42;.48;.6;1" dur="6s" begin="${k * 0.12}s" repeatCount="indefinite"/></rect>`).join("")}
      <g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.45;.5;.8;.86;1" dur="6s" repeatCount="indefinite"/><rect x="${w - 168}" y="${ch - 34}" width="152" height="22" rx="11" fill="${C.panel}" stroke="${A}"/><text class="mono" x="${w - 92}" y="${ch - 19}" font-size="9.5" text-anchor="middle" fill="${A}">✓ saved · cache updated</text></g>
      <g><path d="M0 0 L0 15 L4 11 L7 18 L10 17 L7 10 L12 10 Z" fill="${C.text}" stroke="${C.panel}" stroke-width="1"/><animateMotion path="${cur}" dur="6s" keyPoints="0;1;1" keyTimes="0;.4;1" calcMode="linear" repeatCount="indefinite"/></g>${cap(w, ah, "UI updates as data arrives")}`; },
    // Motion: a GSAP-style timeline; the playhead sweeps and the tweens fill in sync with the ball
    ease: (w, ah) => { const x0 = 44, W = w - x0 - 4, ch = ah - 18; const rows = [["x", 0, 0.55], ["scale", 0.18, 0.5], ["fade", 0.35, 0.45]]; return `<line x1="${x0}" x2="${w - 4}" y1="12" y2="12" stroke="${hair(0.14)}" stroke-dasharray="3 5"/>
      <circle r="6" cy="12" fill="${A}"><animate attributeName="cx" values="${x0 + 6};${w - 10};${w - 10}" keyTimes="0;.6;1" calcMode="spline" keySplines=".65 0 .35 1;0 0 1 1" dur="4s" repeatCount="indefinite"/></circle>
      <clipPath id="tl-clip"><rect x="${x0}" y="0" width="0" height="${ch}"><animate attributeName="width" values="0;${W};${W}" keyTimes="0;.6;1" dur="4s" repeatCount="indefinite"/></rect></clipPath>
      ${rows.map(([l, s0, len], k) => `<text class="mono" x="0" y="${37 + k * 18}" font-size="9" fill="${C.dim}">${l}</text><rect x="${x0}" y="${28 + k * 18}" width="${W}" height="10" rx="5" fill="${hair(0.05)}"/><rect x="${x0 + s0 * W}" y="${28 + k * 18}" width="${len * W}" height="10" rx="5" fill="${A}" fill-opacity=".75" clip-path="url(#tl-clip)"/>`).join("")}
      <line y1="22" y2="${ch - 2}" stroke="${C.text}" stroke-width="1.4"><animate attributeName="x1" values="${x0};${w - 4};${w - 4}" keyTimes="0;.6;1" dur="4s" repeatCount="indefinite"/><animate attributeName="x2" values="${x0};${w - 4};${w - 4}" keyTimes="0;.6;1" dur="4s" repeatCount="indefinite"/></line>${cap(w, ah, "GSAP timeline · tweens in sync")}`; },
    // Languages: typed TypeScript with highlighted tokens
    code: (w, ah) => `<rect x="0" y="0" width="${w}" height="${ah - 18}" rx="10" fill="${hair(0.03)}" stroke="${hair(0.12)}"/><rect x="10" y="8" width="64" height="18" rx="6" fill="${rgba(A, 0.14)}"/><text class="mono" x="42" y="21" font-size="10" text-anchor="middle" fill="${A}">app.ts</text>${rich([[["const ", A], ["dev", C.text], [": Role = {", C.muted]], [["  stack: ", C.muted], ["\"full-stack\"", C.accentPale], [",", C.muted]], [["  ship: ", C.muted], ["true", A], [" };", C.muted]]], 12, 44, 17, 1)}${cap(w, ah, "TypeScript, typed end to end")}`,
    // Backend: a request goes client -> API -> database and the response comes back
    api: (w, ah) => { const py = 30, mid = py + 13; return `<path d="M20 22 H${w - 20}" stroke="${hair(0.14)}" stroke-dasharray="3 5"/><path d="M20 64 H${w - 20}" stroke="${hair(0.14)}" stroke-dasharray="3 5"/>
      ${pill(0, py, 92, "client")}${pill(w / 2 - 38, py, 76, "API", 1)}${pill(w - 96, py, 96, "database")}
      <text class="mono" x="${w / 2}" y="13" font-size="10" text-anchor="middle" fill="${A}" opacity="0"><animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.03;.3;.36;1" dur="5s" repeatCount="indefinite"/>GET /api/jobs</text>
      <text class="mono" x="${w / 2}" y="${ah - 24}" font-size="10" text-anchor="middle" fill="${C.text}" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.4;.45;.8;.86;1" dur="5s" repeatCount="indefinite"/>200 OK · 12 ms</text>
      <circle r="5" fill="${A}"><animateMotion path="M20 22 H${w - 20}" keyPoints="0;1;1" keyTimes="0;.3;1" calcMode="linear" dur="5s" repeatCount="indefinite"/></circle>
      <circle r="5" fill="${C.accentPale}"><animateMotion path="M${w - 20} 64 H20" keyPoints="0;0;1;1" keyTimes="0;.4;.72;1" calcMode="linear" dur="5s" repeatCount="indefinite"/></circle>${cap(w, ah, "request → API → database → response")}`; },
    // Data: a SQL query returns rows, then the result is served from the Redis cache
    rows: (w, ah) => { const ch = ah - 18; const data = [["1", "Delivery Executive"], ["2", "Sales Associate"], ["3", "Shop Assistant"]]; return `<rect x="0" y="0" width="${w}" height="${ch}" rx="12" fill="${hair(0.03)}" stroke="${hair(0.12)}"/>${[14, 26, 38].map((x) => `<circle cx="${x}" cy="12" r="3" fill="${hair(0.3)}"/>`).join("")}<text class="mono" x="${w - 12}" y="15" font-size="9" text-anchor="end" fill="${C.dim}">PostgreSQL</text>
      ${rich([[["SELECT ", A], ["* FROM ", C.muted], ["jobs", C.text]], [["WHERE ", A], ["city = ", C.muted], ["'Jhansi'", C.accentPale], [";", C.muted]]], 14, 42, 17, 1)}
      ${data.map(([i, t], k) => `<g class="rise" style="animation-delay:${(3.2 + k * 0.3).toFixed(1)}s"><rect x="10" y="${70 + k * 21}" width="${w - 20}" height="18" rx="6" fill="${hair(0.05)}" stroke="${hair(0.1)}"/><text class="mono" x="20" y="${83 + k * 21}" font-size="10" fill="${C.dim}">${i}</text><text class="mono" x="40" y="${83 + k * 21}" font-size="10" fill="${C.text}">${t}</text><text class="mono" x="${w - 20}" y="${83 + k * 21}" font-size="10" text-anchor="end" fill="${C.muted}">Jhansi</text></g>`).join("")}
      <g class="pop" style="animation-delay:4.6s"><rect x="10" y="${ch - 30}" width="168" height="20" rx="10" fill="${rgba(A, 0.14)}" stroke="${A}"/><circle cx="24" cy="${ch - 20}" r="3.5" fill="${A}"><animate attributeName="opacity" values="1;.25;1" dur="1.6s" repeatCount="indefinite"/></circle><text class="mono" x="34" y="${ch - 16.5}" font-size="9.5" fill="${A}">Redis cache · HIT 2 ms</text></g>${cap(w, ah, "query → rows → cached")}`; },
    // Integrations: a WhatsApp message triggers a webhook to your API
    ping: (w, ah) => { const my = 28; return `<g class="pop" style="animation-delay:.6s"><rect x="0" y="${my - 18}" width="92" height="36" rx="14" fill="${rgba(A, 0.14)}" stroke="${A}"/><text class="mono" x="46" y="${my + 4}" font-size="11" text-anchor="middle" fill="${A}">Hello 👋</text></g>
      <path d="M100 ${my} H${w - 104}" stroke="${hair(0.14)}" stroke-dasharray="3 5"/>${draw(`M100 ${my} H${w - 104}`, 1.1)}
      <text class="mono" x="${w / 2}" y="${my - 10}" font-size="9.5" text-anchor="middle" fill="${C.dim}">POST /webhook</text>
      <circle r="5" fill="${A}" opacity="0"><set attributeName="opacity" to="1" begin="1.4s" fill="freeze"/><animateMotion path="M100 ${my} H${w - 104}" dur="2.4s" begin="1.4s" repeatCount="indefinite"/></circle>
      <g class="pop" style="animation-delay:.9s"><rect x="${w - 92}" y="${my - 18}" width="92" height="36" rx="10" fill="${C.panel}" stroke="${hair(0.2)}"/><text class="mono" x="${w - 46}" y="${my + 4}" font-size="10.5" text-anchor="middle" fill="${C.text}">your API</text></g>${check(w - 8, my - 18, 2.2)}
      <text class="mono" x="${w - 46}" y="${my + 34}" font-size="9.5" text-anchor="middle" fill="${A}" opacity="0"><animate attributeName="opacity" values="0;1" dur=".3s" begin="2.4s" fill="freeze"/>200 OK</text>${cap(w, ah, "message → webhook → your API")}`; },
    // DevOps: commit -> test -> build -> deploy, each stage checks off
    git: (w, ah) => { const names = [["commit", "git push"], ["test", "GitHub Actions"], ["build", "next build"], ["deploy", "AWS · Vercel"]]; const pw = 96, gap = (w - 4 * pw) / 3, my = 30; return `<path d="M${pw} ${my} H${w - pw}" stroke="${hair(0.16)}" stroke-width="2"/>${draw(`M${pw} ${my} H${w - pw}`, 0.9)}
      ${names.map(([n, sub], k) => { const x = k * (pw + gap); return `<g class="pop" style="animation-delay:${(0.2 + k * 0.2).toFixed(1)}s"><rect x="${x}" y="${my - 15}" width="${pw}" height="30" rx="15" fill="${C.panel}"/><rect x="${x}" y="${my - 15}" width="${pw}" height="30" rx="15" fill="${k === 3 ? rgba(A, 0.16) : hair(0.05)}" stroke="${k === 3 ? A : hair(0.16)}"/><text class="mono" x="${x + pw / 2 - 6}" y="${my + 4}" font-size="11" text-anchor="middle" fill="${k === 3 ? A : C.text}">${n}</text></g>${check(x + pw - 14, my, 1.2 + k * 0.8)}<text class="mono" x="${x + pw / 2}" y="${my + 32}" font-size="9" text-anchor="middle" fill="${C.dim}">${sub}</text>`; }).join("")}
      <circle r="5" fill="${C.accentPale}" opacity="0"><set attributeName="opacity" to="1" begin="1s" fill="freeze"/><animateMotion path="M${pw} ${my} H${w - pw}" dur="3.2s" begin="1s" repeatCount="indefinite"/></circle>
      <g class="pop" style="animation-delay:4.4s"><circle cx="${w - pw / 2 - 28}" cy="${my + 50}" r="3.5" fill="${C.green}"><animate attributeName="opacity" values="1;.25;1" dur="1.6s" repeatCount="indefinite"/></circle><text class="mono" x="${w - pw / 2 - 20}" y="${my + 53.5}" font-size="9.5" fill="${C.green}">LIVE</text></g>${cap(w, ah, "commit → test → build → deploy")}`; },
    // AI: a prompt turns into a reviewed diff
    ai: (w, ah) => { const lw = w * 0.42, rx = lw + 14, rw = w - rx, ch = ah - 18; const diff = [["+ ", "requireAuth(req, res)"], ["+ ", "verifyJWT(token)"], ["  ", "next();"]]; return `<rect x="0" y="0" width="${lw}" height="${ch}" rx="12" fill="${hair(0.03)}" stroke="${hair(0.12)}"/><text class="mono" x="12" y="17" font-size="8.5" letter-spacing="1.4" fill="${C.dim}">PROMPT</text>${typed(["add auth middleware", "to the API"], 12, 40, 18, `class="mono" font-size="11.5" fill="${C.text}"`, 1)}
      <rect x="${rx}" y="0" width="${rw}" height="${ch}" rx="12" fill="${hair(0.03)}" stroke="${hair(0.12)}"/><text class="mono" x="${rx + 12}" y="17" font-size="8.5" letter-spacing="1.4" fill="${C.dim}">DIFF</text>
      ${diff.map(([m, t], k) => `<g class="rise" style="animation-delay:${(2.6 + k * 0.4).toFixed(1)}s"><rect x="${rx + 8}" y="${26 + k * 17}" width="${rw - 16}" height="15" rx="5" fill="${m === "+ " ? rgba(A, 0.12) : "transparent"}"/><text class="mono" x="${rx + 14}" y="${37 + k * 17}" font-size="10.5" fill="${m === "+ " ? A : C.muted}" xml:space="preserve">${m}${t}</text></g>`).join("")}
      ${check(w - 14, ch - 14, 4.2)}<text class="mono" x="${w - 30}" y="${ch - 10.5}" font-size="9.5" text-anchor="end" fill="${A}" opacity="0"><animate attributeName="opacity" values="0;1" dur=".3s" begin="4.3s" fill="freeze"/>reviewed</text>${cap(w, ah, "prompt → review → ship")}`; },
  };
  const P = 24, CELL = 76, TOP = 58, ARTH = 104;
  const H1 = TOP + 2 * CELL + ARTH + 26, H3 = TOP + CELL + ARTH + 26;
  const tiles = [
    { x: 0, y: 0, w: 500, h: H1, n: "01", title: "Frontend & UI", tools: ["Next.js", "React", "Tailwind", "React Query", "Figma"], art: "ui" },
    { x: 516, y: 0, w: 320, h: H1, n: "02", title: "Motion & 3D", tools: ["GSAP", "Framer Motion", "Lenis", "Three.js"], art: "ease" },
    { x: 852, y: 0, w: 300, h: H1, n: "03", title: "Languages", tools: ["TypeScript", "JavaScript", "Python", "HTML5", "CSS3"], art: "code" },
    { x: 0, y: H1 + 16, w: 440, h: H1, n: "04", title: "Backend & APIs", tools: ["Node.js", "Express", "REST APIs", "Socket.io", "JWT", "Prisma"], art: "api" },
    { x: 456, y: H1 + 16, w: 330, h: H1, n: "05", title: "Data", tools: ["PostgreSQL", "MongoDB", "Redis"], art: "rows" },
    { x: 802, y: H1 + 16, w: 350, h: H1, n: "06", title: "Integrations", tools: ["WhatsApp API", "Webhooks", "OAuth 2.0", "Nodemailer"], art: "ping" },
    { x: 0, y: 2 * (H1 + 16), w: 600, h: H3, n: "07", title: "DevOps & Tools", tools: ["Git", "GitHub", "Vercel", "Render", "Linux", "Postman"], art: "git" },
    { x: 616, y: 2 * (H1 + 16), w: 536, h: H3, n: "08", title: "AI-assisted dev", tools: ["Claude", "ChatGPT", "Copilot", "Antigravity", "v0.dev"], art: "ai" },
  ];
  const tileSvg = tiles.map((t, i) => {
    const cols = Math.max(1, Math.floor((t.w - 24) / 82));
    const items = t.tools.map((name, k) => icon(20 + (k % cols) * 82, TOP + Math.floor(k / cols) * CELL, name)).join("");
    const rows = Math.ceil(t.tools.length / cols);
    const artY = TOP + rows * CELL + 6;
    const ah = t.h - artY - 20;
    const art = arts[t.art](t.w - 40, ah);
    return `<g transform="translate(${P + t.x} ${P + t.y})"><g class="pop" style="animation-delay:${(0.1 + i * 0.12).toFixed(2)}s"><rect width="${t.w}" height="${t.h}" rx="20" fill="${C.panel}" stroke="${hair(0.13)}"/><rect x=".5" y=".5" width="${t.w - 1}" height="${t.h - 1}" rx="19.5" fill="none" stroke="${C.accentSoft}" stroke-width="1.4" stroke-linecap="round" pathLength="100" class="trace" style="animation-duration:${9 + i}s;animation-delay:${i * 0.6}s"/>
      <text class="mono" x="20" y="32" font-size="10.5" letter-spacing="2" fill="${A}">${t.n}</text><text class="sans" x="46" y="34" font-size="17" font-weight="700" letter-spacing="-.3" fill="${C.text}">${esc(t.title)}</text><text class="mono" x="${t.w - 20}" y="32" font-size="10" text-anchor="end" fill="${C.dim}">${t.tools.length} TOOLS</text>
      ${items}<g transform="translate(20 ${artY})">${art}</g></g></g>`;
  }).join("\n  ");
  write("stack.svg", frame(1200, 2 * P + 2 * (H1 + 16) + H3, "stack", tileSvg, { orb: false }));
}

/* ------------------------------ CONNECT ----------------------------- */
write(
  "connect.svg",
  frame(1200, 240, "connect", `
  <text class="mono" x="56" y="74" font-size="12" letter-spacing="3" fill="${C.accentSoft}">OPEN TO COLLABS · OPEN SOURCE · FEEDBACK</text>
  <text class="sans" x="54" y="130" font-size="42" font-weight="700" letter-spacing="-1.2" fill="${C.text}">Got something <tspan fill="url(#connect-grad)">worth building?</tspan></text>
  <text class="sans" x="56" y="170" font-size="16" fill="${C.muted}">Reach out through any of the links below. I reply fast.</text>
  <defs>${duotone("duo-blue", [0.42, 0.62, 0.9])}<clipPath id="connect-clip"><rect width="1200" height="240" rx="20"/></clipPath><linearGradient id="connect-mf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#fff"/></linearGradient><mask id="connect-fade" maskUnits="userSpaceOnUse" x="880" y="0" width="320" height="240"><rect x="880" y="0" width="320" height="240" fill="url(#connect-mf)"/></mask></defs>
  ${LIGHT
    ? `<defs><clipPath id="connect-face"><circle cx="1040" cy="120" r="78"/></clipPath></defs><circle cx="1040" cy="120" r="94" fill="none" stroke="${C.accent}" stroke-opacity=".35" stroke-dasharray="3 9"><animateTransform attributeName="transform" type="rotate" from="0 1040 120" to="360 1040 120" dur="40s" repeatCount="indefinite"/></circle><circle cx="1040" cy="120" r="82" fill="#000" stroke="${C.accent}" stroke-width="2"/><image href="${imgUri(IMGCFG.connect.file)}" x="958" y="38" width="164" height="164" clip-path="url(#connect-face)" preserveAspectRatio="${imgPar("connect")}"/>`
    : `<g clip-path="url(#connect-clip)"><image href="${imgUri(IMGCFG.connect.file)}" x="880" y="0" width="320" height="400" preserveAspectRatio="${imgPar("connect")}" filter="url(#duo-blue)" opacity=".7" mask="url(#connect-fade)"/></g>`}`)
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
  const BD = LIGHT
    ? { body: "#FFFFFF", name: "#0F172A", sub: "#64748B", foot: "#94A3B8", bars: "#1E293B", slotFill: "#E2E8F0", slotStroke: "#CBD5E1", strapFill: "#2563EB", strapStroke: "#1D4ED8", strapText: "#FFFFFF", strapHi: "#93C5FD", strapLo: "#1E3A8A", shadow: ".22", carbon: "#94A3B8" }
    : { body: "#0D1522", name: "#F2F5FF", sub: "#83A0C5", foot: "#6F86A8", bars: "#9CB2D2", slotFill: "#030711", slotStroke: "#223B5B", strapFill: "#0D2F66", strapStroke: "#367BE0", strapText: "#D8E8FF", strapHi: "#689DDD", strapLo: "#071D40", shadow: ".7", carbon: "#4B6D9C" };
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
    bars += `<rect x="${bx.toFixed(1)}" y="604" width="${w}" height="${rnd() > 0.8 ? 40 : 34}" fill="${BD.bars}"/>`;
    bx += w + 2.6;
  }

  const tiles = [
    ["CURRENT ROLE", "Founding Engineer", "AMP Elevated Social · Now"],
    ["CORE STACK", "Next.js · React · Node", "TypeScript · PostgreSQL · GSAP"],
    ["BASED IN", "Jhansi, India", "Remote friendly"],
    ["OPEN TO", "Collabs · Open source", "Full-time · Freelance"],
  ];
  const tileSvg = tiles
    .map(([k, v, sub], i) => {
      const x = 520 + (i % 2) * 330, y = 330 + Math.floor(i / 2) * 104;
      return `<g transform="translate(${x} ${y})"><g class="enter" style="animation-delay:${(0.9 + i * 0.12).toFixed(2)}s"><rect width="312" height="90" rx="14" fill="${C.panel}" stroke="${C.ink}" stroke-opacity=".1"/><rect x="0" y="20" width="3" height="50" rx="1.5" fill="${[ACC[0], ACC[1], ACC[3], ACC[4]][i]}"/><text class="mono lbl" x="22" y="28" font-size="10.5" letter-spacing="1.6" style="fill:${[ACC[0], ACC[1], ACC[3], ACC[4]][i]}">${k}</text><text x="22" y="54" font-size="21" fill="${C.text}">${esc(v)}</text><text class="mono" x="22" y="75" font-size="11" fill="${C.dim}" style="fill:${C.dim}">${esc(sub)}</text></g></g>`;
    })
    .join("\n  ");

  const counters = [[String(total.toLocaleString("en-US")), "CONTRIBUTIONS · 12 MO"], [String(active), "ACTIVE DAYS"], [String(best), "LONGEST STREAK"]];
  const counterSvg = counters
    .map(([v, l], i) => `<g><text class="mono lbl" x="${520 + i * 220}" y="196" font-size="10.5" letter-spacing="1.8" style="fill:${[ACC[0], ACC[1], ACC[2]][i]}">${l}</text>${odo(v, 520 + i * 220, 204, 64, (0.5 + i * 0.15).toFixed(2))}</g>`)
    .join("\n  ");

  const tags = chipRow(520, 560, ["Next.js", "React", "TypeScript", "Tailwind", "GSAP", "Node.js", "PostgreSQL", "WhatsApp API"], 640);

  const body = `
  <style>
    text{font-family:${SANS};font-weight:700;fill:${C.text}}
    .bt{fill:${BD.name}}
    .mono{font-family:${MONO};font-weight:400}
    .lbl{fill:${C.accentSoft}}
    .num{fill:${C.text};font-variant-numeric:tabular-nums}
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
    <pattern id="idc-carbon" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V8" stroke="${BD.carbon}" stroke-opacity=".12" stroke-width="2"/></pattern>
    <linearGradient id="idc-steel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E7EFFF"/><stop offset=".2" stop-color="#526178"/><stop offset=".45" stop-color="#ECF4FF"/><stop offset=".6" stop-color="#788AA7"/><stop offset="1" stop-color="#26364D"/></linearGradient>
    <linearGradient id="idc-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.accent}" stop-opacity="0"/><stop offset=".85" stop-color="${C.accentSoft}" stop-opacity=".35"/><stop offset="1" stop-color="${C.accentPale}" stop-opacity=".9"/></linearGradient>
    <linearGradient id="idc-shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>
    <radialGradient id="idc-halo"><stop stop-color="${C.accent}" stop-opacity="${C.glowA}"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient>
    <radialGradient id="idc-red"><stop stop-color="${C.glow}" stop-opacity="${C.glowA2}"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>
    <filter id="idc-shadow" x="-50%" y="-30%" width="200%" height="180%"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#000" flood-opacity="${BD.shadow}"/></filter>
    <image id="idc-img" href="${imgUri(IMGCFG.idCard.file)}" x="100" y="238" width="336" height="420" preserveAspectRatio="${imgPar("idCard")}"/>
    ${clips}
    <clipPath id="idc-photo"><rect x="115" y="253" width="306" height="235" rx="12"/></clipPath>
    <clipPath id="idc-badge"><rect x="93" y="191" width="350" height="473" rx="20"/></clipPath>
    <clipPath id="idc-outer"><rect x="0" y="0" width="1200" height="760" rx="22"/></clipPath>
  </defs>
  <g clip-path="url(#idc-outer)">
    <ellipse cx="260" cy="400" rx="300" ry="360" fill="url(#idc-halo)"/>
    <ellipse cx="450" cy="720" rx="260" ry="260" fill="url(#idc-red)"/>
    <rect x="0" y="0" width="1200" height="760" fill="url(#idc-dots)"/>
    <text x="37" y="178" font-size="100" style="fill:${C.ghost1}">THE</text>
    <text x="37" y="266" font-size="100" style="fill:${C.ghost1}">BUILDER.</text>
    <text x="38" y="716" font-size="49" style="fill:${C.ghost2}">BEHIND THE CODE.</text>

    <text class="mono lbl" x="520" y="52" font-size="11" letter-spacing="1.8">07 / BUILDER CREDENTIALS</text>
    <text x="516" y="112" font-size="46">BUILT. SHIPPED. LIVE.</text>
    <text class="mono" x="520" y="140" font-size="11" style="fill:#8E9DB9">PUBLIC SNAPSHOT / ${snap}</text>
    <circle class="pulse" cx="1126" cy="48" r="4" style="fill:${C.green}"/><text class="mono" x="1112" y="52" font-size="11" text-anchor="end" style="fill:${C.green}">LIVE DATA</text>
    <path d="M520 160 H1160" stroke="${C.ink}" stroke-opacity=".1"/>
    ${counterSvg}
    ${tileSvg}
    <g class="enter" style="animation-delay:1.4s">${tags.svg}</g>
    <g class="enter" style="animation-delay:1.6s"><circle class="pulse" cx="526" cy="650" r="5" style="fill:${C.green}"/><text class="mono" x="542" y="654" font-size="12" style="fill:${C.green}">AVAILABLE FOR WORK</text><text class="mono" x="1160" y="654" font-size="12" text-anchor="end" style="fill:${C.accentSoft}">portfolio-chi-navy-36.vercel.app ↗</text></g>

    <g class="motion">
      <animateTransform attributeName="transform" type="translate" begin="0s" dur="1.65s" values="0 -720;0 -720;0 9;0 -3;0 0" keyTimes="0;.06;.74;.88;1" fill="freeze"/>
      <g class="swing">
        <rect x="244" y="-55" width="48" height="217" rx="7" fill="${BD.strapFill}" stroke="${BD.strapStroke}"/>
        <rect x="247" y="-54" width="42" height="215" rx="5" fill="url(#idc-carbon)"/>
        <path d="M249 -20 L249 155" stroke="${BD.strapHi}" stroke-width="1.5" fill="none"/><path d="M287 -20 L287 155" stroke="${BD.strapLo}" stroke-width="1.5" fill="none"/>
        <text class="mono" x="276" y="-17" font-size="10" transform="rotate(90 276 -17)" style="fill:${BD.strapText}">ANURAG // AMP</text>
        <rect x="246" y="147" width="44" height="42" rx="8" fill="url(#idc-steel)" stroke="#B7C9E1"/>
        <rect x="255" y="156" width="26" height="20" rx="4" fill="#070E1C" stroke="#193451"/>
        <rect x="251" y="177" width="34" height="29" rx="8" fill="url(#idc-steel)" stroke="#A9B9D0"/>
        <g filter="url(#idc-shadow)"><rect x="93" y="191" width="350" height="473" rx="20" fill="${BD.body}" stroke="#518FEA"/><rect x="96" y="194" width="344" height="467" rx="18" fill="url(#idc-carbon)"/></g>
        <rect x="93" y="191" width="350" height="9" fill="${C.glow}" clip-path="url(#idc-badge)"/><rect x="93" y="191" width="350" height="473" rx="20" fill="none" stroke="#518FEA"/>
        <rect x="242" y="202" width="51" height="8" rx="4" fill="${BD.slotFill}" stroke="${BD.slotStroke}"/>
        <text class="bt" x="116" y="238" font-size="19">AK / BUILDER PASS</text>
        <text class="mono" x="400" y="237" font-size="15" text-anchor="end" style="fill:${C.accent}">2026</text>
        <rect x="115" y="253" width="306" height="235" rx="12" fill="#050B18" stroke="#28558B"/>
        <g clip-path="url(#idc-photo)">
          <use href="#idc-img"/>
          <rect x="115" y="253" width="306" height="235" fill="url(#idc-shade)"/>
          <rect class="scan" x="115" y="253" width="306" height="70" fill="url(#idc-scan)"/>
        </g>
        <rect x="116" y="254" width="304" height="233" rx="11" fill="none" stroke="#8CC3FF" stroke-width="2" stroke-dasharray="60 1014"><animate attributeName="stroke-dashoffset" dur="5.5s" values="0;-1074" repeatCount="indefinite"/></rect>
        <rect x="126" y="452" width="164" height="26" rx="5" fill="${C.accent}"/>
        <text class="mono" x="138" y="469" font-size="10" letter-spacing="1" style="fill:#fff;font-weight:400">FOUNDING ENGINEER</text>
        <text class="bt" x="115" y="528" font-size="36">ANURAG</text>
        <text class="bt" x="115" y="564" font-size="36">KANAUJIYA</text>
        <text class="mono" x="116" y="588" font-size="10" style="fill:${BD.sub}">JHANSI / INDIA · @ AMP</text>
        <rect x="366" y="508" width="49" height="39" rx="7" fill="#D2AD60" stroke="#F8D894"/>
        <path d="M367 521 L414 521M367 534 L414 534M381 509 L381 546M400 509 L400 546" stroke="#917539" stroke-width="1.5" fill="none"/>
        ${bars}
        <text class="mono" x="116" y="658" font-size="9" letter-spacing="2" style="fill:${BD.foot}">AK-2026 · github.com/anuragkanaujiya</text>
      </g>
    </g>

    <g class="still" style="display:none">
      <rect x="93" y="191" width="350" height="473" rx="20" fill="${BD.body}" stroke="#518FEA"/>
      <rect x="93" y="191" width="350" height="9" fill="${C.glow}" clip-path="url(#idc-badge)"/><rect x="93" y="191" width="350" height="473" rx="20" fill="none" stroke="#518FEA"/>
      <text class="bt" x="116" y="238" font-size="19">AK / BUILDER PASS</text>
      <use href="#idc-img" clip-path="url(#idc-photo)"/>
      <text class="bt" x="115" y="528" font-size="36">ANURAG</text><text class="bt" x="115" y="564" font-size="36">KANAUJIYA</text>
    </g>
  </g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="760" viewBox="0 0 1200 760" role="img" aria-labelledby="idc-t idc-d"><title id="idc-t">Anurag Kanaujiya — builder ID</title><desc id="idc-d">Animated ID badge: Founding Engineer at AMP Elevated Social India, Jhansi India. ${total} contributions in the last year, ${active} active days, longest streak ${best} days. Snapshot ${snap}.</desc><rect width="1200" height="760" rx="22" fill="${C.bg}"/><rect x=".5" y=".5" width="1199" height="759" rx="21.5" fill="none" stroke="${C.ink}" stroke-opacity=".12"/>${body}</svg>
`;
  write("id-card.svg", svg);
}

/* ------------------------ GITHUB STATS + LANGUAGES ------------------------- */
// Built from PUBLIC data only (data/contributions.json + data/github-stats.json),
// so local runs and the workflow produce identical numbers.
{
  const LOGO = {"TypeScript": ["M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z", "#3178C6"], "JavaScript": ["M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z", "#F7DF1E"], "Python": ["M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z", "#3776AB"], "HTML": ["M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z", "#E34F26"], "CSS": ["M1.5 0h21l-1.91 21.563L11.977 24l-8.565-2.438L1.5 0zm17.09 4.413L5.41 4.41l.213 2.622 10.125.002-.255 2.716h-6.64l.24 2.573h6.182l-.366 3.523-2.91.804-2.956-.81-.188-2.11h-2.61l.29 3.855L12 19.288l5.373-1.53L18.59 4.414z", "#1572B6"], "Go": ["M1.811 10.231c-.047 0-.058-.023-.035-.059l.246-.315c.023-.035.081-.058.128-.058h4.172c.046 0 .058.035.035.07l-.199.303c-.023.036-.082.07-.117.07zM.047 11.306c-.047 0-.059-.023-.035-.058l.245-.316c.023-.035.082-.058.129-.058h5.328c.047 0 .07.035.058.07l-.093.28c-.012.047-.058.07-.105.07zm2.828 1.075c-.047 0-.059-.035-.035-.07l.163-.292c.023-.035.07-.07.117-.07h2.337c.047 0 .07.035.07.082l-.023.28c0 .047-.047.082-.082.082zm12.129-2.36c-.736.187-1.239.327-1.963.514-.176.046-.187.058-.34-.117-.174-.199-.303-.327-.548-.444-.737-.362-1.45-.257-2.115.175-.795.514-1.204 1.274-1.192 2.22.011.935.654 1.706 1.577 1.835.795.105 1.46-.175 1.987-.77.105-.13.198-.27.315-.434H10.47c-.245 0-.304-.152-.222-.35.152-.362.432-.97.596-1.274a.315.315 0 01.292-.187h4.253c-.023.316-.023.631-.07.947a4.983 4.983 0 01-.958 2.29c-.841 1.11-1.94 1.8-3.33 1.986-1.145.152-2.209-.07-3.143-.77-.865-.655-1.356-1.52-1.484-2.595-.152-1.274.222-2.419.993-3.424.83-1.086 1.928-1.776 3.272-2.02 1.098-.2 2.15-.07 3.096.571.62.41 1.063.97 1.356 1.648.07.105.023.164-.117.2m3.868 6.461c-1.064-.024-2.034-.328-2.852-1.029a3.665 3.665 0 01-1.262-2.255c-.21-1.32.152-2.489.947-3.529.853-1.122 1.881-1.706 3.272-1.95 1.192-.21 2.314-.095 3.33.595.923.63 1.496 1.484 1.648 2.605.198 1.578-.257 2.863-1.344 3.962-.771.783-1.718 1.273-2.805 1.495-.315.06-.63.07-.934.106zm2.78-4.72c-.011-.153-.011-.27-.034-.387-.21-1.157-1.274-1.81-2.384-1.554-1.087.245-1.788.935-2.045 2.033-.21.912.234 1.835 1.075 2.21.643.28 1.285.244 1.905-.07.923-.48 1.425-1.228 1.484-2.233z", "#00ADD8"], "Kotlin": ["M24 24H0V0h24L12 12Z", "#7F52FF"], "Swift": ["M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z", "#F05138"], "Shell": ["M21.038,4.9l-7.577-4.498C13.009,0.134,12.505,0,12,0c-0.505,0-1.009,0.134-1.462,0.403L2.961,4.9 C2.057,5.437,1.5,6.429,1.5,7.503v8.995c0,1.073,0.557,2.066,1.462,2.603l7.577,4.497C10.991,23.866,11.495,24,12,24 c0.505,0,1.009-0.134,1.461-0.402l7.577-4.497c0.904-0.537,1.462-1.529,1.462-2.603V7.503C22.5,6.429,21.943,5.437,21.038,4.9z M15.17,18.946l0.013,0.646c0.001,0.078-0.05,0.167-0.111,0.198l-0.383,0.22c-0.061,0.031-0.111-0.007-0.112-0.085L14.57,19.29 c-0.328,0.136-0.66,0.169-0.872,0.084c-0.04-0.016-0.057-0.075-0.041-0.142l0.139-0.584c0.011-0.046,0.036-0.092,0.069-0.121 c0.012-0.011,0.024-0.02,0.036-0.026c0.022-0.011,0.043-0.014,0.062-0.006c0.229,0.077,0.521,0.041,0.802-0.101 c0.357-0.181,0.596-0.545,0.592-0.907c-0.003-0.328-0.181-0.465-0.613-0.468c-0.55,0.001-1.064-0.107-1.072-0.917 c-0.007-0.667,0.34-1.361,0.889-1.8l-0.007-0.652c-0.001-0.08,0.048-0.168,0.111-0.2l0.37-0.236 c0.061-0.031,0.111,0.007,0.112,0.087l0.006,0.653c0.273-0.109,0.511-0.138,0.726-0.088c0.047,0.012,0.067,0.076,0.048,0.151 l-0.144,0.578c-0.011,0.044-0.036,0.088-0.065,0.116c-0.012,0.012-0.025,0.021-0.038,0.028c-0.019,0.01-0.038,0.013-0.057,0.009 c-0.098-0.022-0.332-0.073-0.699,0.113c-0.385,0.195-0.52,0.53-0.517,0.778c0.003,0.297,0.155,0.387,0.681,0.396 c0.7,0.012,1.003,0.318,1.01,1.023C16.105,17.747,15.736,18.491,15.17,18.946z M19.143,17.859c0,0.06-0.008,0.116-0.058,0.145 l-1.916,1.164c-0.05,0.029-0.09,0.004-0.09-0.056v-0.494c0-0.06,0.037-0.093,0.087-0.122l1.887-1.129 c0.05-0.029,0.09-0.004,0.09,0.056V17.859z M20.459,6.797l-7.168,4.427c-0.894,0.523-1.553,1.109-1.553,2.187v8.833 c0,0.645,0.26,1.063,0.66,1.184c-0.131,0.023-0.264,0.039-0.398,0.039c-0.42,0-0.833-0.114-1.197-0.33L3.226,18.64 c-0.741-0.44-1.201-1.261-1.201-2.142V7.503c0-0.881,0.46-1.702,1.201-2.142l7.577-4.498c0.363-0.216,0.777-0.33,1.197-0.33 c0.419,0,0.833,0.114,1.197,0.33l7.577,4.498c0.624,0.371,1.046,1.013,1.164,1.732C21.686,6.557,21.12,6.411,20.459,6.797z", "#4EAA25"], "Java": ["M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z", "#ED8B00"], "C": ["M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z", "#A8B9CC"], "C++": ["M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z", "#00599C"], "PHP": ["M7.01 10.207h-.944l-.515 2.648h.838c.556 0 .97-.105 1.242-.314.272-.21.455-.559.55-1.049.092-.47.05-.802-.124-.995-.175-.193-.523-.29-1.047-.29zM12 5.688C5.373 5.688 0 8.514 0 12s5.373 6.313 12 6.313S24 15.486 24 12c0-3.486-5.373-6.312-12-6.312zm-3.26 7.451c-.261.25-.575.438-.917.551-.336.108-.765.164-1.285.164H5.357l-.327 1.681H3.652l1.23-6.326h2.65c.797 0 1.378.209 1.744.628.366.418.476 1.002.33 1.752a2.836 2.836 0 0 1-.305.847c-.143.255-.33.49-.561.703zm4.024.715l.543-2.799c.063-.318.039-.536-.068-.651-.107-.116-.336-.174-.687-.174H11.46l-.704 3.625H9.388l1.23-6.327h1.367l-.327 1.682h1.218c.767 0 1.295.134 1.586.401s.378.7.263 1.299l-.572 2.944h-1.389zm7.597-2.265a2.782 2.782 0 0 1-.305.847c-.143.255-.33.49-.561.703a2.44 2.44 0 0 1-.917.551c-.336.108-.765.164-1.286.164h-1.18l-.327 1.682h-1.378l1.23-6.326h2.649c.797 0 1.378.209 1.744.628.366.417.477 1.001.331 1.751zM17.766 10.207h-.943l-.516 2.648h.838c.557 0 .971-.105 1.242-.314.272-.21.455-.559.551-1.049.092-.47.049-.802-.125-.995s-.524-.29-1.047-.29z", "#777BB4"], "Rust": ["M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z", "#CE422B"], "Ruby": ["M20.156.083c3.033.525 3.893 2.598 3.829 4.77L24 4.822 22.635 22.71 4.89 23.926h.016C3.433 23.864.15 23.729 0 19.139l1.645-3 2.819 6.586.503 1.172 2.805-9.144-.03.007.016-.03 9.255 2.956-1.396-5.431-.99-3.9 8.82-.569-.615-.51L16.5 2.114 20.159.073l-.003.01zM0 19.089zM5.13 5.073c3.561-3.533 8.157-5.621 9.922-3.84 1.762 1.777-.105 6.105-3.673 9.636-3.563 3.532-8.103 5.734-9.864 3.957-1.766-1.777.045-6.217 3.612-9.75l.003-.003z", "#CC342D"], "Dart": ["M4.105 4.105S9.158 1.58 11.684.316a3.079 3.079 0 0 1 1.481-.315c.766.047 1.677.788 1.677.788L24 9.948v9.789h-4.263V24H9.789l-9-9C.303 14.5 0 13.795 0 13.105c0-.319.18-.818.316-1.105l3.789-7.895zm.679.679v11.787c.002.543.021 1.024.498 1.508L10.204 23h8.533v-4.263L4.784 4.784zm12.055-.678c-.899-.896-1.809-1.78-2.74-2.643-.302-.267-.567-.468-1.07-.462-.37.014-.87.195-.87.195L6.341 4.105l10.498.001z", "#0175C2"], "Dockerfile": ["M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.887c0 .102.082.185.185.186m-2.93 0h2.12a.186.186 0 00.184-.186V6.29a.185.185 0 00-.185-.185H8.1a.185.185 0 00-.185.185v1.887c0 .102.083.185.185.186m-2.964 0h2.119a.186.186 0 00.185-.186V6.29a.185.185 0 00-.185-.185H5.136a.186.186 0 00-.186.185v1.887c0 .102.084.185.186.186m5.893 2.715h2.118a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.93 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.083.185.185.185m-2.964 0h2.119a.185.185 0 00.185-.185V9.006a.185.185 0 00-.184-.186h-2.12a.186.186 0 00-.186.186v1.887c0 .102.084.185.186.185m-2.92 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.082.185.185.185M23.763 9.89c-.065-.051-.672-.51-1.954-.51-.338.001-.676.03-1.01.087-.248-1.7-1.653-2.53-1.716-2.566l-.344-.199-.226.327c-.284.438-.49.922-.612 1.43-.23.97-.09 1.882.403 2.661-.595.332-1.55.413-1.744.42H.751a.751.751 0 00-.75.748 11.376 11.376 0 00.692 4.062c.545 1.428 1.355 2.48 2.41 3.124 1.18.723 3.1 1.137 5.275 1.137.983.003 1.963-.086 2.93-.266a12.248 12.248 0 003.823-1.389c.98-.567 1.86-1.288 2.61-2.136 1.252-1.418 1.998-2.997 2.553-4.4h.221c1.372 0 2.215-.549 2.68-1.009.309-.293.55-.65.707-1.046l.098-.288Z", "#2496ED"], "SCSS": ["M12 0c6.627 0 12 5.373 12 12s-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0zM9.615 15.998c.175.645.156 1.248-.024 1.792l-.065.18c-.024.061-.052.12-.078.176-.14.29-.326.56-.555.81-.698.759-1.672 1.047-2.09.805-.45-.262-.226-1.335.584-2.19.871-.918 2.12-1.509 2.12-1.509v-.003l.108-.061zm9.911-10.861c-.542-2.133-4.077-2.834-7.422-1.645-1.989.707-4.144 1.818-5.693 3.267C4.568 8.48 4.275 9.98 4.396 10.607c.427 2.211 3.457 3.657 4.703 4.73v.006c-.367.18-3.056 1.529-3.686 2.925-.675 1.47.105 2.521.615 2.655 1.575.436 3.195-.36 4.065-1.649.84-1.261.766-2.881.404-3.676.496-.135 1.08-.195 1.83-.104 2.101.24 2.521 1.56 2.43 2.1-.09.539-.523.854-.674.944-.15.091-.195.12-.181.181.015.09.091.09.21.075.165-.03 1.096-.45 1.141-1.471.045-1.29-1.186-2.729-3.375-2.7-.9.016-1.471.091-1.875.256-.03-.045-.061-.075-.105-.105-1.35-1.455-3.855-2.475-3.75-4.41.03-.705.285-2.564 4.8-4.814 3.705-1.846 6.661-1.335 7.171-.21.733 1.604-1.576 4.59-5.431 5.024-1.47.165-2.235-.404-2.431-.615-.209-.225-.239-.24-.314-.194-.12.06-.045.255 0 .375.12.3.585.825 1.396 1.095.704.225 2.43.359 4.5-.45 2.324-.899 4.139-3.405 3.614-5.505l.073.067z", "#CC6699"], "Vue": ["M24,1.61H14.06L12,5.16,9.94,1.61H0L12,22.39ZM12,14.08,5.16,2.23H9.59L12,6.41l2.41-4.18h4.43Z", "#4FC08D"], "Svelte": ["M10.354 21.125a4.44 4.44 0 0 1-4.765-1.767 4.109 4.109 0 0 1-.703-3.107 3.898 3.898 0 0 1 .134-.522l.105-.321.287.21a7.21 7.21 0 0 0 2.186 1.092l.208.063-.02.208a1.253 1.253 0 0 0 .226.83 1.337 1.337 0 0 0 1.435.533 1.231 1.231 0 0 0 .343-.15l5.59-3.562a1.164 1.164 0 0 0 .524-.778 1.242 1.242 0 0 0-.211-.937 1.338 1.338 0 0 0-1.435-.533 1.23 1.23 0 0 0-.343.15l-2.133 1.36a4.078 4.078 0 0 1-1.135.499 4.44 4.44 0 0 1-4.765-1.766 4.108 4.108 0 0 1-.702-3.108 3.855 3.855 0 0 1 1.742-2.582l5.589-3.563a4.072 4.072 0 0 1 1.135-.499 4.44 4.44 0 0 1 4.765 1.767 4.109 4.109 0 0 1 .703 3.107 3.943 3.943 0 0 1-.134.522l-.105.321-.286-.21a7.204 7.204 0 0 0-2.187-1.093l-.208-.063.02-.207a1.255 1.255 0 0 0-.226-.831 1.337 1.337 0 0 0-1.435-.532 1.231 1.231 0 0 0-.343.15L8.62 9.368a1.162 1.162 0 0 0-.524.778 1.24 1.24 0 0 0 .211.937 1.338 1.338 0 0 0 1.435.533 1.235 1.235 0 0 0 .344-.151l2.132-1.36a4.067 4.067 0 0 1 1.135-.498 4.44 4.44 0 0 1 4.765 1.766 4.108 4.108 0 0 1 .702 3.108 3.857 3.857 0 0 1-1.742 2.583l-5.589 3.562a4.072 4.072 0 0 1-1.135.499m10.358-17.95C18.484-.015 14.082-.96 10.9 1.068L5.31 4.63a6.412 6.412 0 0 0-2.896 4.295 6.753 6.753 0 0 0 .666 4.336 6.43 6.43 0 0 0-.96 2.396 6.833 6.833 0 0 0 1.168 5.167c2.229 3.19 6.63 4.135 9.812 2.108l5.59-3.562a6.41 6.41 0 0 0 2.896-4.295 6.756 6.756 0 0 0-.665-4.336 6.429 6.429 0 0 0 .958-2.396 6.831 6.831 0 0 0-1.167-5.168Z", "#FF3E00"], "Lua": ["M.38 10.377l-.272-.037c-.048.344-.082.695-.101 1.041l.275.016c.018-.34.051-.682.098-1.02zM4.136 3.289l-.184-.205c-.258.232-.509.48-.746.734l.202.188c.231-.248.476-.49.728-.717zM5.769 2.059l-.146-.235c-.296.186-.586.385-.863.594l.166.219c.27-.203.554-.399.843-.578zM1.824 18.369c.185.297.384.586.593.863l.22-.164c-.205-.271-.399-.555-.58-.844l-.233.145zM1.127 16.402l-.255.104c.129.318.274.635.431.943l.005.01.245-.125-.005-.01c-.153-.301-.295-.611-.421-.922zM.298 9.309l.269.063c.076-.332.168-.664.272-.986l-.261-.087c-.108.332-.202.672-.28 1.01zM.274 12.42l-.275.01c.012.348.04.699.083 1.043l.273-.033c-.042-.336-.069-.68-.081-1.02zM.256 14.506c.073.34.162.682.264 1.014l.263-.08c-.1-.326-.187-.658-.258-.99l-.269.056zM11.573.275L11.563 0c-.348.012-.699.039-1.044.082l.034.273c.338-.041.68-.068 1.02-.08zM23.221 8.566c.1.326.186.66.256.992l.27-.059c-.072-.34-.16-.682-.262-1.014l-.264.081zM17.621 1.389c-.309-.164-.627-.314-.947-.449l-.107.252c.314.133.625.281.926.439l.128-.242zM15.693.572c-.332-.105-.67-.199-1.01-.277l-.063.268c.332.076.664.168.988.273l.085-.264zM6.674 1.545c.298-.15.606-.291.916-.418L7.486.873c-.317.127-.632.272-.937.428l-.015.008.125.244.015-.008zM23.727 11.588l.275-.01a11.797 11.797 0 0 0-.082-1.045l-.273.033c.041.338.068.682.08 1.022zM13.654.105c-.346-.047-.696-.08-1.043-.098l-.014.273c.339.018.683.051 1.019.098l.038-.273zM9.544.527l-.058-.27c-.34.072-.681.16-1.014.264l.081.262c.325-.099.659-.185.991-.256zM1.921 5.469l.231.15c.185-.285.384-.566.592-.834l-.217-.17c-.213.276-.417.563-.606.854zM.943 7.318l.253.107c.132-.313.28-.625.439-.924l-.243-.128c-.163.307-.314.625-.449.945zM18.223 21.943l.145.234c.295-.186.586-.385.863-.594l-.164-.219c-.272.204-.557.4-.844.579zM21.248 19.219l.217.17c.215-.273.418-.561.607-.854l-.23-.148c-.186.285-.385.564-.594.832zM19.855 20.715l.184.203c.258-.23.51-.479.746-.732l-.201-.188c-.23.248-.477.488-.729.717zM22.359 17.504l.244.129c.162-.307.314-.625.449-.945l-.254-.107a11.27 11.27 0 0 1-.439.923zM23.617 13.629l.273.039c.049-.346.082-.695.102-1.043l-.275-.014c-.018.338-.051.682-.1 1.018zM23.156 15.621l.264.086c.107-.332.201-.67.279-1.01l-.268-.063c-.077.333-.169.665-.275.987zM22.453 6.672c.154.303.297.617.424.932l.256-.104c-.131-.322-.277-.643-.436-.953l-.244.125zM8.296 23.418c.331.107.67.201 1.009.279l.062-.268c-.331-.076-.663-.168-.986-.273l-.085.262zM10.335 23.889c.345.049.696.082 1.043.102l.014-.275c-.339-.018-.682-.051-1.019-.098l-.038.271zM17.326 22.449c-.303.154-.613.297-.926.424l.104.256c.318-.131.639-.275.947-.434l.004-.002-.123-.246-.006.002zM4.613 21.467c.274.213.562.418.854.605l.149-.23c-.285-.184-.565-.385-.833-.592l-.17.217zM12.417 23.725l.009.275c.348-.014.699-.041 1.045-.084l-.035-.271c-.336.041-.68.068-1.019.08zM6.37 22.604c.307.162.625.314.946.449l.107-.254c-.313-.133-.624-.279-.924-.439l-.129.244zM3.083 20.041c.233.258.48.51.734.746l.188-.201c-.249-.23-.49-.477-.717-.729l-.205.184zM14.445 23.475l.059.27c.34-.074.68-.162 1.014-.266l-.082-.262c-.325.099-.659.185-.991.258zM21.18.129A2.689 2.689 0 1 0 21.18 5.507 2.689 2.689 0 1 0 21.18.129zM15.324 15.447c0 .471.314.66.852.66.67 0 1.297-.396 1.297-1.016v-.645c-.23.107-.379.141-1.107.24-.735.109-1.042.306-1.042.761zM12 2.818c-5.07 0-9.18 4.109-9.18 9.18 0 5.068 4.11 9.18 9.18 9.18 5.07 0 9.18-4.111 9.18-9.18 0-5.07-4.11-9.18-9.18-9.18zm-2.487 13.77H5.771v-6.023h.769v5.346h2.974v.677zm4.13 0h-.619v-.67c-.405.57-.811.793-1.446.793-.843 0-1.38-.463-1.38-1.182v-3.271h.686v3c0 .52.347.85.893.85.719 0 1.181-.578 1.181-1.461v-2.389h.686v4.33zm-.53-8.393c0-1.484 1.205-2.689 2.689-2.689s2.688 1.205 2.688 2.689-1.203 2.688-2.688 2.688-2.689-1.203-2.689-2.688zm5.567 7.856v.52c-.223.059-.33.074-.471.074-.34 0-.637-.238-.711-.57-.381.406-.918.637-1.471.637-.877 0-1.422-.463-1.422-1.248 0-.527.256-.916.76-1.123.266-.107.414-.141 1.389-.264.545-.066.719-.191.719-.48v-.182c0-.412-.348-.645-.967-.645-.645 0-.957.24-1.016.77h-.693c.041-1 .686-1.404 1.734-1.404 1.066 0 1.627.412 1.627 1.182v2.412c0 .215.133.338.373.338.041-.002.074-.002.149-.017z", "#2C2D72"], "R": ["M12 2.746c-6.627 0-12 3.599-12 8.037 0 3.897 4.144 7.144 9.64 7.88V16.26c-2.924-.915-4.925-2.755-4.925-4.877 0-3.035 4.084-5.494 9.12-5.494 5.038 0 8.757 1.683 8.757 5.494 0 1.976-.999 3.379-2.662 4.272.09.066.174.128.258.216.169.149.25.363.372.544 2.128-1.45 3.44-3.437 3.44-5.631 0-4.44-5.373-8.038-12-8.038zm-2.111 4.99v13.516l4.093-.002-.002-5.291h1.1c.225 0 .321.066.549.25.272.22.715.982.715.982l2.164 4.063 4.627-.002-2.864-4.826s-.086-.193-.265-.383a2.22 2.22 0 00-.582-.416c-.422-.214-1.149-.434-1.149-.434s3.578-.264 3.578-3.826c0-3.562-3.744-3.63-3.744-3.63zm4.127 2.93l2.478.002s1.149-.062 1.149 1.127c0 1.165-1.149 1.17-1.149 1.17h-2.478zm1.754 6.119c-.494.049-1.012.079-1.54.088v1.807a16.622 16.622 0 002.37-.473l-.471-.891s-.108-.183-.248-.394c-.039-.054-.08-.098-.111-.137z", "#276DC3"]};
  let cal = [], gs = null;
  try { cal = JSON.parse(fs.readFileSync("data/contributions.json", "utf8")).days; } catch {}
  try { gs = JSON.parse(fs.readFileSync("data/github-stats.json", "utf8")); } catch {}
  if (cal.length && gs) {
    const fmt = (n) => Number(n).toLocaleString("en-US");
    const W = 590, H = 356, A = C.accent;
    // ---- numbers from the contribution calendar ----
    let total = 0, active = 0, run = 0, best = 0;
    cal.forEach((d) => { total += d.count; if (d.count > 0) { active++; run++; best = Math.max(best, run); } else run = 0; });
    let cur = 0;
    for (let i = cal.length - 1; i >= 0; i--) { if (cal[i].count > 0) cur++; else if (i === cal.length - 1) continue; else break; }
    const weeks = [];
    for (let i = 0; i < cal.length; i += 7) weeks.push(cal.slice(i, i + 7).reduce((n, d) => n + d.count, 0));
    const wk = weeks.slice(-52), mx = Math.max(...wk, 1);
    const since = new Date(gs.createdAt).toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

    // ---- GitHub at a glance ----
    const cw = 534, ch = 70, step = cw / (wk.length - 1);
    const pts = wk.map((v, i) => [i * step, ch - 6 - (v / mx) * (ch - 18)]);
    const line = pts.map(([x, y], i) => (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1)).join(" ");
    const area = `${line} L${cw} ${ch} L0 ${ch} Z`;
    const peak = pts[wk.indexOf(mx)];
    const tiles = [
      [fmt(active), "ACTIVE DAYS"], [fmt(best), "LONGEST STREAK"], [fmt(cur), "CURRENT STREAK"],
      [fmt(gs.prsMerged), "PRS MERGED"], [fmt(gs.publicRepos), "PUBLIC REPOS"], [fmt(gs.issues), "ISSUES OPENED"],
    ];
    const tileSvg = tiles.map(([v, l], i) => {
      const x = 28 + (i % 3) * 180, y = 226 + Math.floor(i / 3) * 64;
      return `<g transform="translate(${x} ${y})"><g class="rise" style="animation-delay:${(0.5 + i * 0.08).toFixed(2)}s"><rect width="170" height="54" rx="12" fill="${hair(0.04)}" stroke="${hair(0.1)}"/><rect x="0" y="14" width="3" height="26" rx="1.5" fill="${A}"/><text class="sans" x="16" y="30" font-size="21" font-weight="700" letter-spacing="-.4" fill="${C.text}">${v}</text><text class="mono" x="16" y="45" font-size="8.5" letter-spacing="1.4" fill="${C.dim}">${l}</text></g></g>`;
    }).join("");
    const glance = `
  <defs><linearGradient id="gl-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${A}" stop-opacity=".32"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></linearGradient></defs>
  <g class="rise"><circle cx="34" cy="33" r="4" fill="${C.green}"><animate attributeName="opacity" values="1;.25;1" dur="1.8s" repeatCount="indefinite"/></circle>
  <text class="mono" x="46" y="37" font-size="11" letter-spacing="2.4" fill="${A}">GITHUB AT A GLANCE</text>
  <text class="mono" x="562" y="37" font-size="10.5" text-anchor="end" fill="${C.dim}">@${esc(gs.login)} · since ${since}</text></g>
  <g class="rise d1"><text class="sans" x="26" y="94" font-size="50" font-weight="700" letter-spacing="-1.8" fill="${C.text}">${fmt(total)}</text>
  <text class="mono" x="${26 + String(fmt(total)).length * 29 + 12}" y="92" font-size="11.5" fill="${C.muted}">contributions · last 12 months</text></g>
  <g transform="translate(28 112)"><path d="${area}" fill="url(#gl-area)"><animate attributeName="opacity" values="0;1" dur="1.2s" begin=".8s" fill="freeze"/></path>
    <path d="${line}" fill="none" stroke="${A}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" pathLength="100" class="draw" style="animation-delay:.5s"/>
    <circle cx="${peak[0].toFixed(1)}" cy="${peak[1].toFixed(1)}" r="4.5" fill="${C.panel}" stroke="${A}" stroke-width="2" class="twinkle"/>
    <text class="mono" x="${Math.min(cw - 4, Math.max(60, peak[0])).toFixed(1)}" y="${Math.max(10, peak[1] - 9).toFixed(1)}" font-size="9" text-anchor="middle" fill="${C.dim}">peak week · ${fmt(mx)}</text></g>
  ${tileSvg}`;
    write("stats.svg", frame(W, H, "stats", glance, { orb: false, trace: true }));

    // ---- Top languages ----
    const langs = gs.languages.slice(0, 5);
    const sum = gs.languages.reduce((n, l) => n + l.bytes, 0) || 1;
    const bytesFmt = (b) => (b >= 1e6 ? (b / 1e6).toFixed(1) + " MB" : (b / 1e3).toFixed(0) + " KB");
    const colorOf = (n) => { const c = (LOGO[n] || [])[1]; return !c || c === "#000000" ? C.text : c; };
    let sx = 0;
    const seg = langs.map((l, i) => { const w = Math.max(6, (l.bytes / sum) * 534); const out = `<rect x="${sx.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="12" fill="${colorOf(l.name)}"><animate attributeName="opacity" values="0;1" dur=".6s" begin="${(0.3 + i * 0.12).toFixed(2)}s" fill="freeze"/></rect>`; sx += w; return out; }).join("");
    const maxPct = langs[0].bytes / sum;
    const rows = langs.map((l, i) => {
      const y = 98 + i * 50, pct = (l.bytes / sum) * 100, logo = LOGO[l.name], col = colorOf(l.name);
      const glyph = logo ? `<g transform="translate(9 9) scale(.67)"><path d="${logo[0]}" fill="${col}"/></g>` : `<text class="mono" x="17" y="22" font-size="11" font-weight="700" text-anchor="middle" fill="${col}">${esc(l.name.slice(0, 2))}</text>`;
      return `<g transform="translate(28 ${y})"><g class="rise" style="animation-delay:${(0.4 + i * 0.1).toFixed(2)}s"><rect width="34" height="34" rx="10" fill="${hair(0.05)}" stroke="${hair(0.12)}"/>${glyph}
        <text class="sans" x="48" y="15" font-size="14.5" font-weight="700" fill="${C.text}">${esc(l.name)}</text><text class="mono" x="48" y="30" font-size="9.5" fill="${C.dim}">${bytesFmt(l.bytes)}</text>
        <rect x="190" y="14" width="270" height="6" rx="3" fill="${hair(0.08)}"/><rect x="190" y="14" width="0" height="6" rx="3" fill="${col}" fill-opacity=".9"><animate attributeName="width" values="0;${(270 * (l.bytes / sum) / maxPct).toFixed(1)}" dur="1.1s" begin="${(0.6 + i * 0.12).toFixed(2)}s" calcMode="spline" keyTimes="0;1" keySplines=".16 1 .3 1" fill="freeze"/></rect>
        <text class="sans" x="534" y="24" font-size="18" font-weight="700" letter-spacing="-.4" text-anchor="end" fill="${C.text}">${pct.toFixed(1)}<tspan font-size="11" fill="${C.dim}">%</tspan></text></g></g>`;
    }).join("");
    const langSvg = `
  <g class="rise"><text class="mono" x="28" y="37" font-size="11" letter-spacing="2.4" fill="${A}">TOP LANGUAGES</text><text class="mono" x="562" y="37" font-size="10.5" text-anchor="end" fill="${C.dim}">across ${gs.publicRepos} public repos</text></g>
  <g transform="translate(28 56)"><clipPath id="lg-clip"><rect width="534" height="12" rx="6"/></clipPath><g clip-path="url(#lg-clip)"><rect width="534" height="12" fill="${hair(0.06)}"/>${seg}</g></g>
  ${rows}`;
    write("langs.svg", frame(W, H, "langs", langSvg, { orb: false, trace: true }));
  }
}

/* ------------------------------ FOOTER ------------------------------ */
write(
  "footer.svg",
  frame(1200, 230, "footer", `
  <defs><clipPath id="foot-face"><circle cx="600" cy="62" r="34"/></clipPath></defs>
  <g class="pop"><circle cx="600" cy="62" r="42" fill="none" stroke="${C.accent}" stroke-opacity=".25"/>
  <circle cx="600" cy="62" r="40" fill="none" stroke="${C.accentSoft}" stroke-width="2" stroke-linecap="round" pathLength="100" class="trace" style="animation-duration:5s"/>
  <image href="${imgUri(IMGCFG.footer.file)}" x="548" y="24" width="104" height="130" clip-path="url(#foot-face)" preserveAspectRatio="${imgPar("footer")}"/></g>
  <text class="sans write" x="600" y="148" font-size="46" font-weight="600" letter-spacing="-1.2" text-anchor="middle" fill="${C.text}" stroke="${C.text}" stroke-width="1">Anurag Kanaujiya</text>
  <path d="M430 168 H770" stroke="${C.glow}" stroke-width="2.5" stroke-linecap="round" fill="none" pathLength="100" class="draw" style="animation-delay:2.4s"/>
  <g class="rise" style="animation-delay:3s"><text class="mono" x="600" y="198" font-size="12" letter-spacing="3" text-anchor="middle" fill="${C.dim}">FAST · ANIMATED · PRODUCTION-GRADE</text></g>
  <g class="twinkle"><circle cx="360" cy="150" r="2.5" fill="${C.accentSoft}"/></g><g class="twinkle" style="animation-delay:1.1s"><circle cx="850" cy="120" r="2.5" fill="${C.glow}"/></g><g class="twinkle" style="animation-delay:2s"><circle cx="1000" cy="170" r="2" fill="${C.accentSoft}"/></g>`)
);
