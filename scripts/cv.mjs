// Builds the CV from the site's own content: public/Ethan-Vletter-Resume.pdf (the site's "Download resume" button)
// and public/Ethan-Vletter-Resume.docx (the same CV as a Word document, scripts/cv-docx.mjs):
//   npm run cv
// The job, education, interests and skills come from src/content/profile.ts and src/content/skills.ts, so the CV
// follows the site (skills: "Day to day" first, the rest under "Have used in the past", as on the site).
// The profile text and the projects below are CV-only. It also writes cv/cv.html, the page that gets printed.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { skillGroups } from "../src/content/skills.ts";
import { profile, timeline } from "../src/content/profile.ts";
import { writeDocx } from "./cv-docx.mjs";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const dot = (s) => (/[.!?]$/.test(s) ? s : s + ".");

// ---------- CV-only content ----------
const summary =
  "Software developer with a BSc in Computer Science from the University of Pretoria, building software solutions and full-stack web apps that make everyday life as efficient as possible. I like figuring out how things work, I enjoy a complex problem, and I care about making what I build feel fast and simple to use.";
const projects = [
  { title: "Portfolio website", tag: "Personal project &middot; React, TypeScript, Vite, Tailwind CSS", when: "ethanvletter.co.za", points: ["My own site, with a live canvas animation and a pre-rendered home page for a fast first load."] },
  { title: "noted.notes", tag: "Personal project &middot; VS Code extension, JavaScript", when: "2026", points: ["A local VS Code extension that opens a plain .notes file as a to-do board and note tiles."] },
  { title: "The Free Range Fund", tag: "Personal project &middot; Next.js, TypeScript, Prisma, SQLite", when: "In progress", points: ["A spending tracker and TFSA planner."] },
  { title: "B.R.A.D., Bot to Report Abusive Domains", tag: "University project &middot; Capstone, DevOps engineer", when: "2025", points: ["A web app that analyses malicious URLs with containerised microservices. Ran Docker and CI/CD."] },
];
const contact = [
  { v: "ethanvletter.co.za", href: "https://ethanvletter.co.za" },
  { v: profile.email, href: `mailto:${profile.email}` },
  { v: "github.com/EthanVletter", href: profile.github },
  { v: "linkedin.com/in/ethan-vletter", href: profile.linkedin },
];

// ---------- from the site ----------
const jobs = timeline
  .filter((t) => t.type === "work")
  .map((t) => ({ title: t.title, org: esc(t.place), when: t.period, points: t.points.map((p) => esc(dot(p))) }));
const education = timeline.filter((t) => t.type === "education").map((t) => ({ title: t.title, org: esc(t.place), when: t.period }));
const interests = profile.interests.map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(", ") + ".";
const daily = skillGroups
  .map((g) => ({ group: g.group, items: g.items.filter((s) => s.show && s.daily) }))
  .filter((g) => g.items.length);
const past = skillGroups
  .map((g) => ({ group: g.group, items: g.items.filter((s) => s.show && !s.daily).map((s) => s.name) }))
  .filter((g) => g.items.length);

// ---------- markup ----------
const bullets = (pts) => (pts?.length ? `<ul>${pts.map((p) => `<li>${p}</li>`).join("")}</ul>` : "");
const item = (x, sub) =>
  `<div class="item"><div class="ih"><span class="it">${x.title}</span><span class="iw">${x.when}</span></div><p class="io">${sub}</p>${bullets(x.points)}</div>`;
// a skill's logo (public/skills), inline before its name; day-to-day skills only, as on the site
const icon = (s) => (s.icon && !s.icon.startsWith("glyph:") ? `<img src="../public/skills/${s.icon}.svg" alt="">` : "");

const css = `
@font-face{font-family:Inter;src:url(../public/fonts/inter.woff2) format("woff2");font-weight:100 900}
@font-face{font-family:"JetBrains Mono";src:url(../public/fonts/jetbrains-mono.woff2) format("woff2");font-weight:100 900}
@page{size:A4;margin:0}
*{box-sizing:border-box}
html,body{margin:0}
body{-webkit-print-color-adjust:exact;print-color-adjust:exact;font:9.4pt/1.45 Inter,system-ui,sans-serif;color:#292d3e;background:#fff}
a{color:inherit;text-decoration:none}
p,ul,dl,dd{margin:0}
ul{padding:0}
.page{width:210mm;height:297mm;overflow:hidden;background:#fff}

/* navy header like the site's hero: name and role on the left, contact stacked on the right */
header{background:#202233;color:#c8d0f0;padding:8mm 16mm 6.5mm;display:flex;justify-content:space-between;align-items:flex-end}
h1{font:600 22pt/1 "JetBrains Mono",monospace;letter-spacing:-.02em;color:#fff;margin:0}
.role{font:500 7.8pt "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.14em;color:#ff5fa2;margin-top:2.6mm}
.contact{text-align:right;font:7.8pt/1.7 "JetBrains Mono",monospace;color:#82aaff}

/* the body: plain page, mono headings with a thin rule */
main{padding:6mm 16mm 0}
h2{font:600 7.6pt "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.16em;color:#3b5bc0;margin:4.6mm 0 2mm;display:flex;align-items:center;gap:3mm}
h2::after{content:"";flex:1;height:1px;background:#cdd0e3}
h2:first-child{margin-top:0}
.item{margin-bottom:2.4mm}.item:last-child{margin:0}
.ih{display:flex;justify-content:space-between;gap:3mm}.it{font-weight:600}
.iw{font:7.8pt "JetBrains Mono",monospace;color:#4e5579;white-space:nowrap}
.io{color:#4e5579;font-size:8.8pt}
ul{padding-left:4mm;margin-top:.8mm}li{margin-bottom:.5mm}li::marker{color:#d1246b}

/* skills, split as on the site, as plain text */
.sl{font:500 6.8pt "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.14em;color:#4e5579;margin:2.2mm 0 1.2mm}
.sl:first-child{margin-top:0}
.sk{white-space:nowrap}.sk img{width:3mm;height:3mm;vertical-align:-.5mm;margin-right:1mm}
dl{display:grid;grid-template-columns:1fr 1fr;gap:1mm 6mm;font-size:8.6pt}
dt{font-weight:600;display:inline}dt::after{content:": "}dd{display:inline;color:#4e5579}`;

const html = `<!doctype html>
<!-- Written by scripts/cv.mjs (npm run cv). Edit that script or the site's content, not this file. -->
<html lang="en"><head><meta charset="utf-8"><title>Ethan Vletter CV</title><style>${css}</style></head>
<body><div class="page">
<header><div><h1>${profile.name}</h1><p class="role">${profile.role} &middot; ${profile.location}</p></div>
<div class="contact">${contact.map((c) => `<a href="${c.href}">${c.v}</a>`).join("<br>")}</div></header>
<main>
<h2>Profile</h2><p>${summary}</p>
<h2>Experience</h2>${jobs.map((j) => item(j, j.org)).join("")}
<h2>Education</h2>${education.map((e) => item(e, e.org)).join("")}
<h2>Projects</h2>${projects.map((p) => item(p, p.tag)).join("")}
<h2>Skills</h2><div class="skills">
<p class="sl">Day to day</p><dl>${daily.map((g) => `<div><dt>${g.group}</dt><dd>${g.items.map((s) => `<span class="sk">${icon(s)}${s.name}</span>`).join(", ")}</dd></div>`).join("")}</dl>
<p class="sl">Have used in the past</p><dl>${past.map((g) => `<div><dt>${g.group}</dt><dd>${g.items.join(", ")}</dd></div>`).join("")}</dl>
</div>
<h2>Interests</h2><p>${interests}</p>
</main>
</div></body></html>
`;

mkdirSync(resolve("cv"), { recursive: true });
const page = resolve("cv/cv.html");
writeFileSync(page, html);

// ---------- print ----------
const browsers = [
  process.env.CHROME_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const browser = browsers.find((b) => existsSync(b));
if (!browser) throw new Error("No Edge or Chrome found, set CHROME_PATH");

const out = resolve("public/Ethan-Vletter-Resume.pdf");
const userData = mkdtempSync(join(tmpdir(), "cv-"));
try {
  execFileSync(
    browser,
    ["--headless=new", "--disable-gpu", `--user-data-dir=${userData}`, "--allow-file-access-from-files", "--no-pdf-header-footer", `--print-to-pdf=${out}`, pathToFileURL(page).href],
    { stdio: "ignore", timeout: 90_000 },
  );
} finally {
  rmSync(userData, { recursive: true, force: true });
}
console.log(`wrote ${out} (${Math.round(statSync(out).size / 1024)} KB)`);

// ---------- the Word version ----------
const docx = resolve("public/Ethan-Vletter-Resume.docx");
await writeDocx(
  docx,
  { name: profile.name, role: profile.role, location: profile.location, contact, summary, jobs, education, projects, daily, past, interests },
  browser,
);
console.log(`wrote ${docx} (${Math.round(statSync(docx).size / 1024)} KB)`);
