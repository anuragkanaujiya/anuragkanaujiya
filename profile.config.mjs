/**
 * ╔════════════════════════════════════════════════════════════════════╗
 * ║  PROFILE CONFIG — the ONE file that defines the whole GitHub profile ║
 * ╚════════════════════════════════════════════════════════════════════╝
 *
 * Everything you see on the profile (text, links, jobs, projects, toolkit,
 * ID badge, photos, colours, the resume block) comes from this file.
 * Nothing personal is hardcoded in the scripts.
 *
 * ── Make it for someone else ──────────────────────────────────────────
 *  1. Copy this repo into  <their-github-username>/<their-github-username>
 *  2. Edit THIS file (and drop their photos into ./assets, screenshots into
 *     ./assets/shots).
 *  3. npm run build        → regenerates every SVG + README.md
 *  4. git add -A && git commit && git push
 *  (Also set  github  below; the GitHub Action then refreshes stats daily.)
 *
 * Section guide:  1 identity · 2 links · 3 hero · 4 section titles · 5 about ·
 *   6 experience · 7 projects · 8 toolkit · 9 ID badge · 10 connect · 11 footer ·
 *   12 resume (collapsible block) · 13 photos · 14 theme
 */

/* ───────────── 1. IDENTITY ───────────── */
export const person = {
  github: "anuragkanaujiya",     // GitHub username (= the profile repo name)
  firstName: "Anurag",
  lastName: "Kanaujiya",
  initials: "AK",
  role: "Founding Engineer",
  company: "AMP",                          // short, used in small labels
  companyFull: "AMP Elevated Social India", // long, used in the ID card + alt text
  city: "Jhansi",
  region: "Uttar Pradesh",
  country: "India",
  countryCode: "IN",
  availableForWork: true,
  availableLabel: "AVAILABLE FOR WORK",
  year: 2026,                              // printed on the ID badge
};

/* ───────────── 2. LINKS ───────────── */
// Leave a value "" to hide that button everywhere (profile + README).
export const links = {
  portfolio: "https://portfolio-chi-navy-36.vercel.app",
  linkedin: "https://linkedin.com/in/anurag-kanaujiya-70a9bb323",
  email: "anuroy0120@gmail.com",      // shown as a "Say hello" mailto button (public!)
  instagram: "https://instagram.com/anurag_developer_",
};

/* ───────────── 3. HERO (top banner) ───────────── */
export const hero = {
  roles: ["Founding Engineer @ AMP", "Next.js & React Architect", "Real-Time & AI Systems"], // rotating subtitle
  ticker: ["NEXT.JS", "REACT", "TYPESCRIPT", "TAILWIND", "GSAP", "FRAMER MOTION", "NODE.JS", "EXPRESS", "POSTGRESQL", "MONGODB", "REDIS", "SOCKET.IO", "THREE.JS", "WHATSAPP API"], // scrolling strip
  currently: ["CURRENTLY", "AMP · Founding Eng"], // floating card [small label, text]
  chips: ["Next.js", "GSAP"],                     // two floating bubbles
  altText: "Full Stack Developer building scalable, high-performance web applications with Next.js, React, GSAP, Node.js and PostgreSQL.", // screen-reader text
};

/* ───────────── 4. SECTION TITLES ───────────── */
// [number, small label, first line, highlighted (blue) second line]
export const sectionTitles = {
  about: ["01", "ABOUT", "Hello, I'm", "Anurag."],
  experience: ["02", "EXPERIENCE", "Shipping in", "production."],
  work: ["03", "SELECTED WORK", "Products,", "not tutorials."],
  toolkit: ["04", "TOOLKIT", "The tools I", "reach for."],
  commits: ["05", "COMMIT LOG", "Proof of work,", "daily."],
  connect: ["06", "CONNECT", "Let's build", "something fast."],
};

/* ───────────── 5. ABOUT ───────────── */
export const about = {
  bio: "Full Stack Developer building scalable, high-performance web apps with Next.js, React, GSAP, Tailwind and Node.js. I ship production features end to end: responsive UI, real-time communication, REST APIs and database work, with a strong focus on clean architecture and smooth, animated experiences.",
  // [big value, label, small line]. Use "{contributions}" to auto-fill the live GitHub count.
  stats: [
    ["7", "projects shipped", "live on the web"],
    ["AMP", "founding engineer", "current role"],
    ["{contributions}", "contributions", "in the last year"],
  ],
  // [LABEL, value] — 4 rows on the right
  facts: [
    ["ROLE", "Founding Engineer @ AMP"],
    ["EDUCATION", "B.C.A. · S.R. College · 2023 – 2026"],
    ["BASED IN", "Jhansi, Uttar Pradesh"],
    ["EXPLORING", "AI agents · real-time · 3D web"],
  ],
};

/* ───────────── 6. EXPERIENCE ───────────── */
export const experienceFootnote = "AMP Elevated Social India (Pankhuri) · Siharilabs (Chatverce platform) · Freelance: Karmaadhar";
// ── PROJECT CARDS ─ order = order on the profile (2 columns, left→right) ──
export const projectCards = [
  {
    title: "Pankhuri",
    category: "SUBSCRIPTION LEARNING · AT AMP",
    tag: "BUILT AT AMP",
    description: "Subscription video-learning platform for web and iOS/Android: free intros, a paywall, then every course.",
    highlights: ["Free intros", "Offline vault", "Web + iOS/Android"], // 3 short points shown under the text
    tech: ["Next.js", "Expo", "Express", "Prisma", "PostgreSQL"],
    date: "2026 · AMP",
    url: "https://www.pankhuri.co", // "" = private project (no link)
    screenshot: "pankhuri", // key in `projectScreenshots` below
  },
  {
    title: "Karmaadhar Job Portal",
    category: "JOB PORTAL · FREELANCE",
    tag: "FREELANCE",
    description: "End-to-end job portal for candidates, employers and an owner admin, with live updates and role-based access.",
    highlights: ["OTP login", "6-stage applicant board", "Live updates"], // 3 short points shown under the text
    tech: ["Candidates", "Employers (HR)", "Owner admin"],
    date: "2026 · Client project",
    url: "https://karmaadhar.com", // "" = private project (no link)
    screenshot: "karmaadhar", // key in `projectScreenshots` below
  },
  {
    title: "Chatverce Platform",
    category: "FULL STACK · PRODUCTION CRM",
    tag: "PRODUCTION",
    description: "Production CRM and automation platform built at Siharilabs, with real-time data and WhatsApp workflows.",
    highlights: ["Real-time data", "WhatsApp API", "React Query"], // 3 short points shown under the text
    tech: ["Next.js", "TypeScript", "Tailwind"],
    date: "Jan 2026 – 2026",
    url: "https://chatverce.com", // "" = private project (no link)
    screenshot: "chatverce-new", // key in `projectScreenshots` below
  },
  {
    title: "Acadma",
    category: "FULL STACK · LMS PLATFORM",
    tag: "PRODUCTION",
    description: "E-learning platform with course management, video streaming and payments on a Node and Prisma backend.",
    highlights: ["Video streaming", "Payments", "JWT + OTP"], // 3 short points shown under the text
    tech: ["Next.js", "Node.js", "Prisma", "PostgreSQL"],
    date: "2026",
    url: "https://acadma.com", // "" = private project (no link)
    screenshot: "acadma", // key in `projectScreenshots` below
  },
  {
    title: "Intellix-AI",
    category: "FULL STACK · AI + WEBSOCKETS",
    tag: "REAL-TIME",
    description: "Real-time AI chat platform with low-latency Socket.io messaging, Redis caching and OAuth email notifications.",
    highlights: ["Socket.io", "Redis cache", "OAuth email"], // 3 short points shown under the text
    tech: ["Next.js", "Node.js", "MongoDB", "Redis"],
    date: "Apr 2026",
    url: "https://intellix-ai-orcin.vercel.app/", // "" = private project (no link)
    screenshot: "intellix-ai", // key in `projectScreenshots` below
  },
  {
    title: "AK Atelier",
    category: "CREATIVE DEV · 3D WEB",
    tag: "CREATIVE",
    description: "Creative dev studio exploring GSAP + Lenis scroll physics and immersive Three.js 3D experiences.",
    highlights: ["Three.js 3D", "Lenis scroll", "GSAP physics"], // 3 short points shown under the text
    tech: ["Next.js", "GSAP", "Lenis", "Three.js"],
    date: "Oct 2026 – now",
    url: "https://ak-atelier-topaz.vercel.app/", // "" = private project (no link)
    screenshot: "ak-atelier", // key in `projectScreenshots` below
  },
  {
    title: "SihariLabs Studio",
    category: "FRONTEND · AGENCY SITE",
    tag: "AGENCY SITE",
    description: "Official website of the SihariLabs software studio with GSAP-driven interactions and a responsive UI.",
    highlights: ["GSAP animation", "Responsive", "Next.js"], // 3 short points shown under the text
    tech: ["Next.js", "GSAP", "Tailwind", "TypeScript"],
    date: "2026",
    url: "https://siharilabs.com", // "" = private project (no link)
    screenshot: "siharilabs", // key in `projectScreenshots` below
  },
  {
    title: "Foodii Delivery",
    category: "FULL STACK · WEB APP",
    tag: "FULL STACK",
    description: "Food delivery app with dynamic listings, cart workflows and backend APIs for items, users and orders.",
    highlights: ["Dynamic listings", "Cart flow", "Order APIs"], // 3 short points shown under the text
    tech: ["Next.js", "Node.js", "MongoDB", "Tailwind"],
    date: "Nov 2025 – Jan 2026",
    url: "https://foodii-app.vercel.app", // "" = private project (no link)
    screenshot: "foodii", // key in `projectScreenshots` below
  },
  {
    title: "K72 Website Clone",
    category: "FRONTEND · ANIMATION",
    tag: "FRONTEND",
    description: "Recreation of the award-winning K72 site with advanced GSAP scroll and hover animations.",
    highlights: ["GSAP scroll", "Hover effects", "Home + Agent pages"], // 3 short points shown under the text
    tech: ["React", "GSAP", "Tailwind"],
    date: "Nov – Dec 2025",
    url: "https://k72-clone.vercel.app", // "" = private project (no link)
    screenshot: "k72-clone", // key in `projectScreenshots` below
  },
];

// ── EXPERIENCE CARDS (3 columns) ──
export const jobs = [
  {
    role: "Founding Engineer",
    company: "AMP Elevated Social India Pvt. Ltd.",
    meta: "Full-Time · Now", // small line on top of the card
    current: true, // true = glowing "now" card
    accent: 0,  // colour index 0-8 (see theme.accents)
    points: [
      "Building Pankhuri, a subscription learning platform (web + iOS/Android)",
      "Next.js web, Express + Prisma API, Expo mobile app",
      "GitHub Actions CI/CD to AWS (EC2 + RDS)",
    ],
    tech: ["Next.js", "Expo", "Express", "Prisma", "PostgreSQL"],
  },
  {
    role: "Software Engineer",
    company: "Siharilabs Private Limited",
    meta: "Full-Time · From Apr 2026", // small line on top of the card
    current: false, // true = glowing "now" card
    accent: 1,  // colour index 0-8 (see theme.accents)
    points: [
      "Shipped production features on the Chatverce platform (Next.js, Tailwind)",
      "Integrated Meta WhatsApp Business API workflows and webhooks",
      "Worked on Python services and PostgreSQL; fixed production issues",
    ],
    tech: ["Next.js", "Python", "PostgreSQL", "WhatsApp API"],
  },
  {
    role: "Full Stack Developer Intern",
    company: "Siharilabs Private Limited",
    meta: "Internship · Jan – Apr 2026", // small line on top of the card
    current: false, // true = glowing "now" card
    accent: 2,  // colour index 0-8 (see theme.accents)
    points: [
      "Rebuilt the Chatverce frontend with Next.js and Tailwind",
      "Added React Query server-state caching",
      "Built responsive components and integrated backend APIs",
    ],
    tech: ["Next.js", "Tailwind", "React Query", "REST APIs"],
  },
];

// ── TOOLKIT TILES (bento grid). Keep 8 tiles; `art` picks the mini animation: ui, ease, code, api, rows, ping, git, ai ──
export const toolkit = [
  { title: "Frontend & UI", art: "ui", tools: ["Next.js", "React", "Tailwind", "React Query", "Figma"] },
  { title: "Motion & 3D", art: "ease", tools: ["GSAP", "Framer Motion", "Lenis", "Three.js"] },
  { title: "Languages", art: "code", tools: ["TypeScript", "JavaScript", "Python", "HTML5", "CSS3"] },
  { title: "Backend & APIs", art: "api", tools: ["Node.js", "Express", "REST APIs", "Socket.io", "JWT", "Prisma"] },
  { title: "Data", art: "rows", tools: ["PostgreSQL", "MongoDB", "Redis"] },
  { title: "Integrations", art: "ping", tools: ["WhatsApp API", "Webhooks", "OAuth 2.0", "Nodemailer"] },
  { title: "DevOps & Tools", art: "git", tools: ["Git", "GitHub", "Vercel", "Render", "Linux", "Postman"] },
  { title: "AI-assisted dev", art: "ai", tools: ["Claude", "ChatGPT", "Copilot", "Antigravity", "v0.dev"] },
];

/* ───────────── 9. ID BADGE ───────────── */
export const idCard = {
  ghostTop: ["THE", "BUILDER."],          // big faded words behind the badge
  ghostBottom: "BEHIND THE CODE.",
  eyebrow: "07 / BUILDER CREDENTIALS",
  headline: "BUILT. SHIPPED. LIVE.",
  passLabel: "BUILDER PASS",              // top of the badge: "<initials> / <passLabel>"
  strap: "ANURAG // AMP",                 // text on the lanyard
  subtitle: "JHANSI / INDIA · @ AMP",     // small line under the name
  tiles: [                                // 4 info tiles [LABEL, big, small]
    ["CURRENT ROLE", "Founding Engineer", "AMP Elevated Social · Now"],
    ["CORE STACK", "Next.js · React · Node", "TypeScript · PostgreSQL · GSAP"],
    ["BASED IN", "Jhansi, India", "Remote friendly"],
    ["OPEN TO", "Collabs · Open source", "Full-time · Freelance"],
  ],
  tags: ["Next.js", "React", "TypeScript", "Tailwind", "GSAP", "Node.js", "PostgreSQL", "WhatsApp API"],
};

/* ───────────── 10. CONNECT BANNER ───────────── */
export const connect = {
  eyebrow: "OPEN TO COLLABS · OPEN SOURCE · FEEDBACK",
  headline: ["Got something", "worth building?"], // 2nd part is blue
  text: "Reach out through any of the links below. I reply fast.",
  altText: "Got something worth building? Open to collabs, open source and feedback.",
};

/* ───────────── 11. FOOTER ───────────── */
export const footer = {
  tagline: "FAST · ANIMATED · PRODUCTION-GRADE",
};

/* ───────────── 12. RESUME (collapsible block in the README) ───────────── */
export const resume = {
  summary: "Full Stack Developer focused on scalable, high-performance web applications with Next.js, React, GSAP, Tailwind and Node.js. Production experience with responsive UI/UX, real-time communication, REST APIs and performance work, backed by clean architecture and a continuous-learning mindset.",
  experience: [
    { title: "Founding Engineer, AMP Elevated Social India Pvt. Ltd.", when: "Present", text: "Built [Pankhuri](https://www.pankhuri.co) (web and native app) with Next.js, Node.js and Expo." },
    { title: "Software Engineer, Siharilabs", when: "Apr 2026 – Present", text: "Maintained and extended production features of the Chatverce platform (Next.js, Tailwind). Integrated Meta WhatsApp Business API and webhook workflows, worked with Python services and PostgreSQL, diagnosed production issues and supported deployments." },
    { title: "Full Stack Developer Intern, Siharilabs", when: "Jan 2026 – Apr 2026", text: "Rebuilt the Chatverce frontend (Next.js, Tailwind), added React Query server-state caching, built responsive components and integrated backend APIs." },
    { title: "Freelance, [Karmaadhar](https://karmaadhar.com)", when: "", text: "Built the Karmaadhar website and product." },
  ],
  // Projects table is generated from `projectCards` above.
  education: [
    { title: "B.C.A.", where: "S.R. College of Professional Studies, Jhansi", when: "Jul 2023 – May 2026" },
    { title: "Intermediate (Class XII)", where: "Chhatrasal Inter College, Jalaun", when: "2022" },
  ],
  skills: [
    ["Languages", "TypeScript, JavaScript, Python (basic), HTML5, CSS3"],
    ["Frontend", "Next.js, React, Tailwind CSS, GSAP, React Query, Lenis, Three.js"],
    ["Mobile", "Expo / React Native"],
    ["Backend", "Node.js, Express, REST APIs, Socket.io, JWT auth"],
    ["Databases", "PostgreSQL (Prisma), MongoDB, Redis"],
    ["Integrations", "Meta WhatsApp Business API, Webhooks, OAuth 2.0"],
    ["Tools", "Git, GitHub, Postman, Vercel, Render, Linux"],
    ["AI tools", "Claude, GitHub Copilot, ChatGPT, v0.dev, Antigravity"],
  ],
};

/* ───────────── 13. PHOTOS ─────────────
 * 1. Drop the image into ./assets (jpg, png or webp)  2. Put its file name here.
 * `focus` = which part stays visible when cropped:
 *    "xMidYMin" top (faces) · "xMidYMid" center · "xMidYMax" bottom · "xMinYMid" / "xMaxYMid" left / right
 * `fit`: "slice" fills the frame (crops) · "meet" shows the whole image
 */
export const images = {
  hero:    { file: "anurag-hero.jpg",     focus: "xMidYMin", fit: "slice" }, // top banner, right side
  about:   { file: "anurag-portrait.jpg", focus: "xMidYMin", fit: "slice" }, // round photo in "Hello"
  idCard:  { file: "anurag-portrait.jpg", focus: "xMidYMin", fit: "slice" }, // ID badge photo
  connect: { file: "anurag-portrait.jpg", focus: "xMidYMin", fit: "slice" }, // "Got something worth building?"
  footer:  { file: "anurag-portrait.jpg", focus: "xMidYMin", fit: "slice" }, // small round photo
};

/* Project screenshots shown inside each card's browser window (paths relative to ./assets).
 * One image for both themes: key: "shots/a.jpg"   ·   per theme: key: { dark: "...", light: "..." } */
export const projectScreenshots = {
  pankhuri:        "shots/pankhuri.jpg",
  karmaadhar:      "shots/karmaadhar.jpg",
  "chatverce-new": "shots/chatverce-new.jpg",
  acadma:          { dark: "shots/acadma-dark.jpg",      light: "shots/acadma-light.jpg" },
  "ak-atelier":    { dark: "shots/ak-atelier-dark.jpg",  light: "shots/ak-atelier-light.jpg" },
  foodii:          { dark: "shots/foodii-dark.jpg",      light: "shots/foodii-light.jpg" },
  "intellix-ai":   { dark: "shots/intellix-ai-dark.jpg", light: "shots/intellix-ai-light.jpg" },
  "k72-clone":     { dark: "shots/k72-clone-dark.jpg",   light: "shots/k72-clone-light.jpg" },
  siharilabs:      { dark: "shots/siharilabs-dark.jpg",  light: "shots/siharilabs-light.jpg" },
};

/* ───────────── 14. THEME ─────────────
 * Main accent colour of every graphic. The rest of the palette is derived.
 * (Dark = portfolio blue #0080FF. Light = #0070F3.) */
export const theme = {
  accentDark: "#0080FF",
  accentLight: "#0070F3",
};
