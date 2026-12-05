// Builds the portfolio featured images into public/portfolio/<slug>.webp (1200x630).
//  - Cases with a liveUrl: a real screenshot of the live site (headless Edge/Chrome).
//  - Other cases: a brand-styled card whose number and label come straight from
//    cases-data.ts, so nothing on an image can disagree with the card beneath it.
// Run: node scripts/build-portfolio-images.mjs [slug ...]   (no args = all)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public", "portfolio");
const W = 1200;
const H = 630;
const BROWSERS = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
];
const browser = BROWSERS.find(existsSync);
if (!browser) throw new Error("No Edge/Chrome found for headless capture");

const { CASES } = await import(pathToFileURL(path.join(ROOT, "src/app/(marketing)/portfolio/cases-data.ts")).href);
const only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(path.join(tmpdir(), "pf-"));

function shot(url, png, extra = []) {
  execFileSync(
    browser,
    [
      "--headless",
      "--disable-gpu",
      `--user-data-dir=${path.join(tmp, "profile")}`,
      "--no-first-run",
      "--hide-scrollbars",
      `--window-size=${W},${H}`,
      "--force-device-scale-factor=1",
      "--virtual-time-budget=12000",
      `--screenshot=${png}`,
      ...extra,
      url,
    ],
    { stdio: "ignore", timeout: 60000 },
  );
  const t0 = Date.now();
  while (!existsSync(png) && Date.now() - t0 < 60000) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 800);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function cardHtml(c) {
  const m = c.metrics?.[0];
  const inBuild = c.kind === "progress";
  const kind = inBuild ? "In build" : c.kind === "build" ? "Build" : "Outcome";
  const big = m ? esc(m.v) : inBuild ? "In build" : esc(c.client);
  const label = m ? esc(m.k) : inBuild ? "No result claimed yet" : esc(c.industry ?? "");
  const bigSize = big.length > 14 ? 84 : big.length > 9 ? 112 : 150;
  const chips = c.cardTags.slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join("");
  return `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}
body{width:${W}px;height:${H}px;overflow:hidden;font-family:"Segoe UI",Arial,sans-serif;color:#eaf1ff;
background:radial-gradient(900px 520px at 85% -10%,rgba(46,134,255,.45),transparent 60%),radial-gradient(700px 500px at -5% 110%,rgba(16,58,142,.7),transparent 60%),#04070f;position:relative}
body:before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1px);background-size:36px 36px;mask-image:linear-gradient(180deg,#000,transparent 80%)}
.in{position:absolute;inset:0;padding:64px 72px;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;font-size:20px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#6aa6ff}
.top i{font-style:normal;color:#8fa3c7;letter-spacing:.1em}
.mid{margin:auto 0}
.big{font-weight:800;letter-spacing:-.03em;line-height:1;font-size:${bigSize}px;background:linear-gradient(180deg,#fff,#9cc2ff);-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:8px}
.lab{margin-top:18px;font-size:27px;line-height:1.35;color:#b9c8e6;max-width:900px}
.bot{display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
.chips{display:flex;gap:10px;flex-wrap:wrap}
.chips span{font-size:19px;font-weight:600;padding:8px 16px;border:1px solid rgba(106,166,255,.35);border-radius:999px;color:#cfe0ff;background:rgba(46,134,255,.1)}
.who{font-size:22px;font-weight:700;color:#fff;text-align:right;max-width:430px}
</style><body><div class="in">
<div class="top"><span>${kind}</span><i>CeyagMark</i></div>
<div class="mid"><div class="big">${big}</div><div class="lab">${label}</div></div>
<div class="bot"><div class="chips">${chips}</div><div class="who">${esc(c.client)}</div></div>
</div></body>`;
}

const results = [];
for (const c of CASES) {
  if (only.length && !only.includes(c.slug)) continue;
  const png = path.join(tmp, `${c.slug}.png`);
  let mode;
  if (c.liveUrl) {
    mode = "screenshot";
    shot(c.liveUrl, png, c.slug === "case-kenny" ? ["--virtual-time-budget=40000"] : []);
  } else {
    mode = "card";
    const html = path.join(tmp, `${c.slug}.html`);
    writeFileSync(html, cardHtml(c));
    shot(pathToFileURL(html).href, png);
  }
  await sharp(png).resize(W, H, { fit: "cover", position: "top" }).webp({ quality: 82 }).toFile(path.join(OUT, `${c.slug}.webp`));
  results.push(`${c.slug} (${mode})`);
}
console.log(results.join("\n"));
