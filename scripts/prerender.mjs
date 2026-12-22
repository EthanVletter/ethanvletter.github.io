// Runs after `vite build` and `vite build --ssr` (see the build script in package.json): renders the home page to
// HTML and writes it into dist/index.html, so a first visit shows the page before the app's script has run.
import { copyFileSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const dir = "dist";
const { render } = await import(pathToFileURL(resolve("dist-ssr/entry-server.js")).href);
const file = `${dir}/index.html`;
const html = readFileSync(file, "utf8");
const slot = '<div id="root"></div>';
if (!html.includes(slot)) throw new Error(`prerender: ${slot} not found in ${file}`);

// index.html is also what the server sends for every other address (/blog, /projects/...): there the home page's HTML
// is cleared before it is drawn, and the app builds the right page instead
const clear = `<script>if (location.pathname !== "/") document.getElementById("root").textContent = "";</script>`;
writeFileSync(file, html.replace(slot, `<div id="root">${render("/")}</div>${clear}`));
// GitHub Pages has no server to send index.html for every address: it sends 404.html for anything it has no file for
// (/blog/some-post), so 404.html is a copy of index.html and the app builds the right page
copyFileSync(file, `${dir}/404.html`);
rmSync("dist-ssr", { recursive: true, force: true });
console.log(`prerender: wrote the home page into ${file}`);
