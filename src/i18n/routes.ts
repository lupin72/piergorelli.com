export const locales = { en: "en-GB", es: "es-ES" } as const;
export type Language = keyof typeof locales;
export const languageOf = (path: string): Language => /^\/es(?:\/|$)/.test(path) ? "es" : "en";

// Unprefixed paths are the permanent English routes.
export const pages = {
  "/": "/es/",
  "/about/": "/es/sobre-mi/",
  "/services/": "/es/servicios/",
  "/contact/": "/es/contacto/",
  "/contact/thanks/": "/es/contacto/gracias/",
  "/privacy-policy/": "/es/politica-de-privacidad/",
  "/cookie-policy/": "/es/politica-de-cookies/",
  "/accessibility/": "/es/accesibilidad/",
  "/work/piergorelli-com/": "/es/proyectos/piergorelli-com/",
  "/blog/": "/es/blog/",
  "/404.html": "/es/404/",
  "/services/web-development-for-agencies/": "/es/servicios/desarrollo-web-para-agencias/",
  "/services/ai-product-integration/": "/es/servicios/integracion-de-ia-en-productos/",
  "/services/ai-for-agencies/": "/es/servicios/ia-para-agencias/",
  "/services/wordpress-redesign/": "/es/servicios/rediseno-wordpress/"
} as const;

export type Page = keyof typeof pages;
export function route(page: Page, lang: Language) {
  return lang === "en" ? page : pages[page];
}

export function pagePair(path: string) {
  const page = Object.entries(pages).find(([en, es]) => path === en || path === es);
  return page && { en: page[0], es: page[1] };
}

// Keep stable person identifiers across languages, localise page references.
export function schemaUrl(value: unknown, lang: Language) {
  const origin = "https://piergorelli.com";
  if (lang === "en" || typeof value !== "string" || !value.startsWith(origin + "/") || value.endsWith("#person")) return value;
  const url = new URL(value);
  const pair = pagePair(url.pathname);
  if (pair) url.pathname = pair.es;
  return url.href;
}
