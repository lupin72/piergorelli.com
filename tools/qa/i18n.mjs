// Run after astro build. Serve the static output in memory and block third-party requests.
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join } from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const origin = "https://piergorelli.com";
const files = await readdir("dist", { recursive: true });
const pages = files.filter(f => f.endsWith(".html")).map(f => "/" + f.replace(/index\.html$/, ""));
const file = path => join("dist", path, path.endsWith("/") ? "index.html" : "");
const sitemap = await readFile("dist/sitemap-0.xml", "utf8");
const errors = [];
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext({ locale: "en-GB", reducedMotion: "reduce" });
  await context.route("**/*", async r => {
    const url = new URL(r.request().url());
    if (url.origin !== origin) return r.abort();
    const path = file(url.pathname);
    if (!await stat(path).catch(() => null)) return r.fulfill({ status: 404 });
    await r.fulfill({ path, contentType: ({ ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json" })[extname(path)] });
  });
  const tab = await context.newPage();
  tab.on("pageerror", e => errors.push(tab.url() + " " + e.message));
  const graph = new Map();
  for (const path of pages) {
    await tab.setViewportSize({ width: 320, height: 820 });
    await tab.goto(origin + path);
    await tab.evaluate(() => document.fonts.ready);
    const code = path.startsWith("/es/") ? "es" : "en";
    const meta = await tab.evaluate(() => ({
      lang: document.documentElement.lang,
      canonical: document.querySelector('[rel="canonical"]').href,
      noindex: !!document.querySelector('[name="robots"][content="noindex"]'),
      links: [...document.querySelectorAll("a[href],form[action]")].map(a => [a.href || a.action, a.dataset.language]),
      languages: Object.fromEntries([...document.querySelectorAll('link[hreflang]')].map(a => [a.hreflang, a.href])),
      ids: [...document.querySelectorAll("[id]")].map(a => a.id),
      ogLocale: document.querySelector('[property="og:locale"]').content,
      schema: [...document.querySelectorAll('[type="application/ld+json"]')].map(s => JSON.parse(s.textContent)),
    }));
    graph.set(path, meta);
    assert.equal(meta.ogLocale, code === "en" ? "en_GB" : "es_ES");
    for (const entity of meta.schema) {
      if (entity.inLanguage) assert.equal(entity.inLanguage, code);
      if (entity.url) assert.equal(new URL(entity.url).pathname.startsWith("/es/"), code === "es", path);
    }
    if (path === "/" || path === "/es/") {
      await tab.addScriptTag({ path: axe });
      const violations = await tab.evaluate(async () => {
        const result = await window.axe.run(document.querySelector(".languages"));
        return result.violations.map(v => v.id);
      });
      assert.deepEqual(violations, [], path);
    }
    if (code !== meta.lang || meta.canonical !== origin + path || meta.languages[code] !== meta.canonical ||
        meta.languages.en !== meta.languages["x-default"] || sitemap.includes("<loc>" + meta.canonical + "</loc>") === meta.noindex)
      errors.push("metadata " + path + " " + JSON.stringify(meta.languages));
    for (const width of [320, 390, 768, 1181, 1440]) {
      await tab.setViewportSize({ width, height: 820 });
      await tab.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      const overflow = await tab.evaluate(() => {
        const h = document.querySelector(".site-header");
        const bounds = [...h.querySelectorAll(".tools,.brand,.nav,.languages")].map(x => x.getBoundingClientRect());
        const [brand, nav, tools, picker] = bounds;
        if (!picker.width || tools.right > innerWidth || (nav.width ? nav.right > tools.left || nav.left < brand.right : brand.right > tools.left)
          || document.documentElement.scrollWidth > innerWidth + 1) return document.documentElement.scrollWidth;
      });
      if (overflow) errors.push(`layout ${path} ${width} → ${overflow}`);
    }
  }
  for (const [path, meta] of graph) {
    for (const [lang, href] of Object.entries(meta.languages)) {
      if (lang === "x-default") continue;
      const alt = graph.get(new URL(href).pathname);
      if (alt?.lang !== lang || alt.languages[meta.lang] !== meta.canonical || !meta.links.some(([url, code]) => url === href && lang === code))
        errors.push("alternate " + path + " " + href);
    }
    for (const [href, lang] of meta.links) {
      const url = new URL(href);
      if (url.origin !== origin) continue;
      const target = graph.get(url.pathname);
      if (!target && !files.includes(url.pathname.slice(1)) || target && (target.lang !== (lang || meta.lang) ||
         url.hash && !target.ids.includes(decodeURIComponent(url.hash.slice(1)))))
        errors.push("link " + path + " " + href);
    }
  }
  for (const prefix of ["", "/es"]) {
    const index = JSON.parse(await readFile(file(prefix + "/search.json")));
    const feed = await readFile(file(prefix + "/rss.xml"), "utf8");
    assert.equal(index.length, (feed.match(/<item>/g) ?? []).length);
    for (const post of index) assert.ok(post.url.startsWith(prefix + "/blog/") && graph.has(post.url) && feed.includes(post.url), post.url);
  }
  for (const [preferences, expected] of [
    [["it-IT", "fr"], "/"], [["it", "en-US", "es"], "/"], [["es-AR"], "/es/"],
  ]) {
    const visitor = await context.newPage();
    await visitor.addInitScript(languages => {
      Object.defineProperty(navigator, "languages", { value: languages });
      Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Blocked", "SecurityError"); } });
    }, preferences);
    await visitor.goto(origin + "/", { waitUntil: "commit" });
    await visitor.waitForURL(origin + expected);
    assert.equal(visitor.url(), origin + expected);
    await visitor.close();
  }
  await tab.addInitScript(() => Object.defineProperty(navigator, "languages", { value: ["it", "es-MX", "en"] }));
  await tab.goto(origin + "/?ref=test#work", { waitUntil: "commit" });
  await tab.waitForURL(origin + "/es/?ref=test#work");
  await tab.goto(origin + "/about/");
  await tab.locator(".brand").click();
  await tab.waitForURL(origin + "/");
  await tab.locator('[data-language="es"]').click();
  await tab.waitForURL(origin + "/es/");
  assert.equal(await tab.evaluate(() => localStorage.getItem("pg-language")), "es");
  await tab.keyboard.press("Control+k");
  await tab.locator(".palette input").fill("diseno de interfaces");
  await tab.getByRole("option", { name: /diseño de interfaces/ }).waitFor();
  await tab.locator(".palette input").fill("Cambiar a ingles");
  await tab.keyboard.press("Enter");
  await tab.waitForURL(origin + "/");
  assert.equal(await tab.evaluate(() => localStorage.getItem("pg-language")), "en");
  await tab.goto(origin + "/");
  assert.equal(tab.url(), origin + "/");
  await tab.goto(origin + "/es/sobre-mi/");
  assert.equal(await tab.evaluate(() => localStorage.getItem("pg-language")), "en");
  await tab.locator('[data-language="en"]').click();
  await tab.waitForURL(origin + "/about/");
  await tab.locator('[data-language="es"]').click();
  await tab.waitForURL(origin + "/es/sobre-mi/");
  await tab.goto(origin + "/", { waitUntil: "commit" });
  await tab.waitForURL(origin + "/es/");
  await tab.goto(origin + "/contact/");
  assert.equal(tab.url(), origin + "/contact/");
  assert.equal(await tab.evaluate(() => localStorage.getItem("pg-language")), "es");
  console.log(`Checked ${pages.length} pages, language preferences, feeds and search indexes`);
} finally {
  await browser.close();
  if (errors.length) throw Error([...new Set(errors)].join("\n"));
}
