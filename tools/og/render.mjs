// Renders the default social image (public/og-default.png) from tools/og/default.html.
// Usage: node tools/og/render.mjs [output path] [--es]
import { chromium } from "playwright-core";
import { fileURLToPath } from "node:url";

const src = new URL("./default.html", import.meta.url);
const spanish = process.argv.includes("--es");
const filename = spanish ? "og-default-es.png" : "og-default.png";
const out = process.argv.slice(2).find(arg => arg !== "--es") ?? fileURLToPath(new URL(`../../public/${filename}`, import.meta.url));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(src.href);
if (spanish) {
  await page.evaluate(() => {
    document.documentElement.lang = "es";
    document.querySelector(".top .mono").textContent = "Desarrollador web e IA · Valencia";
    document.querySelector(".frame span").textContent = "H1.HUMAN · 800×196";
    document.querySelector("h1").firstChild.textContent = "Programo";
    document.querySelector(".machine").textContent = "Desarrollo web e IA para agencias creativas cuando la idea es difícil de llevar a la práctica.";
    document.querySelector(".bottom .mono:last-child").textContent = "Desarrollo · IA para agencias · IA en productos";
  });
}
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out });
await browser.close();
console.log(out);
