// Opens a URL in headless Edge, waits in real time, logs console errors, and takes screenshots while scrolling.
// usage: node cdp.mjs <url> <outdir> <shots> <wait ms>
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";

const [url, out, shots = "1", wait = "8000"] = process.argv.slice(2);
const edge = spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", [
  "--headless=new", "--remote-debugging-port=9333", "--window-size=1440,1000", "--hide-scrollbars",
  `--user-data-dir=${out}/cdp-profile`, "about:blank",
]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 40; i++) {
  try { targets = await (await fetch("http://127.0.0.1:9333/json")).json(); if (targets.some((t) => t.type === "page")) break; } catch {}
  await sleep(250);
}
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") console.log("EXCEPTION", m.params.exceptionDetails.exception?.description?.slice(0, 500));
  if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning"))
    console.log(m.params.type.toUpperCase(), m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 500));
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send("Runtime.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url });
await sleep(6000);
// jump to the section named in the URL's #hash, if any
await send("Runtime.evaluate", { expression: "location.hash && document.getElementById(location.hash.slice(1))?.scrollIntoView()" });
await sleep(Number(wait));
for (let s = 0; s < Number(shots); s++) {
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`${out}/shot${s}.png`, Buffer.from(data, "base64"));
  await send("Runtime.evaluate", { expression: "window.scrollBy(0, 900)" });
  await sleep(Number(wait));
}
const r = await send("Runtime.evaluate", { expression: "document.querySelectorAll('figure').length + ' tiles, ' + document.querySelectorAll('figure canvas, figure svg path').length + ' drawn elements'", returnByValue: true });
console.log(r.result.value);
ws.close();
edge.kill();
process.exit(0);
