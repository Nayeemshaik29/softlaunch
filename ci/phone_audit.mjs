// Phone audit: opens every screen of the Android app as different testers and reports what a person would trip over.
//   1. start the backend, an emulator and the debug app (adb reverse tcp:8080 + tcp:9000)
//   2. node ci/phone_audit.mjs <email> <password> [outDir]      (a LOCAL test account, never a real one)
// Testers = phone size × text size, the idea from github.com/pierridotite/mobile-agent-testers, but scripted: no AI, no uploads.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const [email, password, out = "/tmp/phone-audit"] = process.argv.slice(2);
if (!password) { console.error("usage: node ci/phone_audit.mjs <email> <password> [outDir]"); process.exit(2); }
mkdirSync(out, { recursive: true });
const ADB = process.env.ADB ?? `${process.env.HOME}/Library/Android/sdk/platform-tools/adb`;
const adb = (...a) => execFileSync(ADB, a, { encoding: "utf8", maxBuffer: 1 << 26 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const APP = "com.softlaunch.app";

const TESTERS = [
  { name: "everyday phone", size: "1080x2400", density: 420, font: "1.0" },
  { name: "small old phone", size: "720x1280", density: 320, font: "1.0" },
  { name: "large text", size: "1080x2400", density: 420, font: "1.5" },
  { name: "small phone + largest text", size: "720x1280", density: 320, font: "2.0" },
];
const SCREENS = ["swipe", "likes", "matches", "notifications", "plus", "hearts", "desires", "filters", "details", "settings"];

const IN_PAGE = `(async () => {
  const W = screen.width, H = innerHeight, issues = [];   // screen, not innerWidth: an overflowing page makes innerWidth grow
  const name = (e) => (e.getAttribute("aria-label") || e.innerText || e.placeholder || e.id || e.tagName).trim().replace(/\\s+/g, " ").slice(0, 50);
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && +s.opacity > 0.05 && !e.closest("[aria-hidden=true],.sr-only,[href='#main']"); };   // #main: the keyboard-only skip link
  const scroller = (e) => { for (let p = e.parentElement; p; p = p.parentElement) if (/(auto|scroll)/.test(getComputedStyle(p).overflowX)) return true; return false; };
  if (document.documentElement.scrollWidth > W + 1) issues.push("page scrolls sideways by " + (document.documentElement.scrollWidth - W) + "px");
  for (const i of document.images) if (i.complete && !i.naturalWidth) issues.push("broken image: " + (i.alt || i.src).slice(0, 60));
  const controls = [...document.querySelectorAll("button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=switch],[role=radio]")].filter(shown);
  for (const e of controls) {
    const labelled = e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") || e.innerText?.trim() || (e.labels && e.labels.length) || e.title;
    if (!labelled) issues.push("no label for screen readers: " + e.outerHTML.slice(0, 90));
    const box = (e.matches("input[type=checkbox],input[type=radio],input[type=range]") && e.closest("label")) || e;
    const r = box.getBoundingClientRect();
    if (Math.min(r.width, r.height) < 24 && getComputedStyle(e).display !== "inline") issues.push("tap target too small (" + Math.round(r.width) + "x" + Math.round(r.height) + "): " + name(e));
  }
  for (const e of document.querySelectorAll("main *,header *,nav *,[role=dialog] *")) {
    if (!shown(e) || !e.childNodes.length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if ((r.right > W + 2 || r.left < -2) && !scroller(e)) issues.push("text runs off the screen: " + name(e));
    if (/(hidden|clip)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2 && s.textOverflow !== "ellipsis") issues.push("text cut off: " + name(e));
  }
  // can every control be reached? scroll each into view and see whether something else sits on top of it
  for (const e of controls) {
    if (e.disabled || e.closest("nav")) continue;
    e.scrollIntoView({ block: "center" }); await new Promise((r) => setTimeout(r, 25));
    const r = e.getBoundingClientRect(), x = Math.min(W - 2, Math.max(2, r.left + r.width / 2)), y = r.top + r.height / 2;
    if (y < 0 || y > H) { if (!e.matches("input") && !scroller(e)) issues.push("can't be scrolled into view: " + name(e)); continue; }
    const top = document.elementFromPoint(x, y);
    if (top && top !== e && !e.contains(top) && !top.contains(e) && !(e.labels && [...e.labels].some((l) => l.contains(top)))) issues.push("covered by <" + top.tagName.toLowerCase() + " " + String(top.className).slice(0, 40) + ">: " + name(e));
  }
  scrollTo(0, 0);
  return JSON.stringify([...new Set(issues)]);
})()`;

async function connect() {
  let pid = ""; for (let i = 0; i < 40 && !pid; i++) { try { pid = adb("shell", "pidof", APP).trim(); } catch {} await sleep(500); }
  adb("forward", "tcp:9333", `localabstract:webview_devtools_remote_${pid}`);
  let page; for (let i = 0; i < 40 && !page; i++) { try { page = (await (await fetch("http://127.0.0.1:9333/json")).json()).find((t) => t.type === "page"); } catch {} await sleep(500); }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = new Map(), errors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown") errors.push("crash: " + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).slice(0, 160));
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") errors.push(`${m.params.entry.text.slice(0, 120)} ${(m.params.entry.url ?? "").replace(/\?.*/, "").slice(-70)}`);
  };
  const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await cdp("Runtime.enable"); await cdp("Log.enable"); errors.length = 0;
  const js = async (expression) => { const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); return r.result?.result?.value ?? r.result?.exceptionDetails?.exception?.description; };
  return { js, errors, close: () => ws.close() };
}
const goto = async (p, path) => { await p.js(`location.assign(${JSON.stringify(path)})`); await sleep(5500); };
const shot = (file) => writeFileSync(file, execFileSync(ADB, ["exec-out", "screencap", "-p"], { maxBuffer: 1 << 26 }));

let total = 0; const report = {};
try {
  for (const t of TESTERS) {
    adb("shell", "wm", "size", t.size); adb("shell", "wm", "density", String(t.density)); adb("shell", "settings", "put", "system", "font_scale", t.font);
    await sleep(2500);
    adb("shell", "am", "force-stop", APP); adb("shell", "am", "start", "-n", `${APP}/.MainActivity`); await sleep(9000);
    const p = await connect();
    await sleep(3000);
    if ((await p.js("location.pathname")).startsWith("/login")) {
      report[`${t.name} /login`] = JSON.parse(await p.js(IN_PAGE)); shot(`${out}/${t.name.replace(/\W+/g, "-")}-login.png`);
      await p.js(`(() => { const set = (el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); };
        set(document.querySelector("input[type=email]"), ${JSON.stringify(email)}); set(document.querySelector("input[type=password]"), ${JSON.stringify(password)}); document.querySelector("form").requestSubmit(); })()`);
      await sleep(6000);
      if ((await p.js("location.pathname")).startsWith("/login")) throw new Error("sign-in failed: " + (await p.js("document.querySelector('[role=alert]')?.innerText")));
    }
    for (const s of SCREENS) {
      p.errors.length = 0; await goto(p, `/${s}/`);
      for (let i = 0; i < 16 && !(await p.js("document.querySelector('main')?.innerText.trim().length > 10")); i++) await sleep(500);
      const where = await p.js("location.pathname");
      const issues = JSON.parse((await p.js(IN_PAGE)) || "[]"); await sleep(300);
      if (!where.startsWith(`/${s}`)) issues.unshift(`opened ${where} instead`);
      if (!(await p.js("document.querySelector('main')?.innerText.trim().length"))) issues.unshift("blank screen");
      issues.push(...new Set(p.errors));
      report[`${t.name} /${s}`] = issues; shot(`${out}/${t.name.replace(/\W+/g, "-")}-${s}.png`);
    }
    p.close();
  }
} finally {
  adb("shell", "wm", "size", "reset"); adb("shell", "wm", "density", "reset"); adb("shell", "settings", "put", "system", "font_scale", "1.0");
}
for (const [k, v] of Object.entries(report)) { console.log(`${v.length ? "❌" : "✅"} ${k}`); v.forEach((i) => console.log("     " + i)); total += v.length; }
writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
console.log(`\n${total ? `${total} finding(s)` : "Nothing found"}, ${Object.keys(report).length} screens, screenshots in ${out}`);
process.exit(total ? 1 : 0);
