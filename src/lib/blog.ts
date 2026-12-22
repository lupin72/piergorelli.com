import { locales, type Language } from "../i18n/routes";
import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

export const PILLARS = {
  dev: "Dev",
  ai: "AI in practice",
  agencies: "AI for agencies",
  reviews: "Reviews",
  freelance: "Freelance",
} as const;

// Until posts carry a `pillar` field (see docs/redesign-plan.md §3.2), derive it from the slug.
const PILLAR_BY_ID: Record<string, keyof typeof PILLARS> = {
  "creating-a-custom-n8n-node-for-wordpress-managing-custom-post-types": "ai",
  "hidden-potential-by-adam-grant-review": "reviews",
  "freelance-and-full-remote-a-guide-to-surviving-part-1": "freelance",
  "freelance-and-full-remote-a-guide-to-surviving-part-2": "freelance",
};

export type PillarKey = keyof typeof PILLARS;

export const pillarKeyOf = (post: Post): PillarKey => PILLAR_BY_ID[postKey(post)] ?? "dev";
export const pillarOf = (post: Post) => labels(postLanguage(post))[pillarKeyOf(post)];

/** Copy for the blog index and the /blog/topic/[slug]/ pages. `tag`: outside the four pillars (plan §3.5). */
export const PILLAR_INFO: Record<PillarKey, {
  slug: string;
  tagline: string;
  body: string;
  seoTitle: string;
  seoDescription: string;
  tag?: boolean;
}> = {
  dev: {
    slug: "dev",
    tagline: "Front-end craft, CMS and performance: notes from the build.",
    body: "Astro, GSAP, WordPress and Drupal, performance budgets and accessibility: what actually works when an agency design has to ship. Plus the occasional homelab experiment.",
    seoTitle: "Web Development Articles: Astro, GSAP, CMS | Pier Gorelli",
    seoDescription: "Hands-on web development notes from agency projects: Astro, GSAP animations, WordPress and Drupal, performance, accessibility and homelab experiments.",
  },
  ai: {
    slug: "ai-in-practice",
    tagline: "LLMs, agents and automations, shipped for real.",
    body: "How I put language models into sites and products: RAG on existing content, agents, n8n workflows, real costs and pitfalls, and the AI-assisted setup I use every day.",
    seoTitle: "AI in Practice: LLM, Agents & n8n Articles | Pier Gorelli",
    seoDescription: "Practical AI engineering notes: LLM integrations, RAG, agents, n8n automations and AI-assisted development, written from real client work.",
  },
  agencies: {
    slug: "ai-for-agencies",
    tagline: "What AI changes inside a creative agency, without the jargon.",
    body: "Use cases, workflows and adoption notes for agency owners and producers: what to automate, what to keep human, how to brief an AI feature.",
    seoTitle: "AI for Creative Agencies: Use Cases & Workflows | Pier Gorelli",
    seoDescription: "AI for creative agencies in plain words: automation use cases, n8n workflows, adoption and briefing tips from a developer who works with agencies.",
  },
  reviews: {
    slug: "reviews",
    tagline: "Books and tools worth your time.",
    body: "Short, honest reviews of the books and tools that shape how I work: design systems, AI engineering, freelancing.",
    seoTitle: "Book & Tool Reviews for Developers | Pier Gorelli",
    seoDescription: "Honest reviews of books and tools for developers and freelancers: design systems, AI engineering, productivity and the craft of shipping.",
  },
  freelance: {
    slug: "freelance",
    tagline: "Remote freelancing, from someone who's done it for years.",
    body: "How to survive (and enjoy) full-remote freelance life: clients, time, tools and sanity.",
    seoTitle: "Freelance & Remote Work Articles | Pier Gorelli",
    seoDescription: "Notes on freelance, full-remote work from a developer freelancing since 2012: clients, time management, tools and staying sane.",
    tag: true,
  },
};

const spanish: typeof PILLAR_INFO = {
  dev: {
    slug: "desarrollo",
    tagline: "Front-end, CMS y rendimiento a pie de obra.",
    body: "Astro, GSAP, WordPress y Drupal, presupuestos de rendimiento y accesibilidad. Qué funciona al llevar a producción el diseño de una agencia, con algún experimento de laboratorio en casa.",
    seoTitle: "Desarrollo web, Astro, GSAP y CMS | Pier Gorelli",
    seoDescription: "Notas prácticas sobre desarrollo web para agencias, animación con GSAP, WordPress, Drupal, rendimiento y accesibilidad.",
  },
  ai: {
    slug: "ia-en-la-practica",
    tagline: "Modelos de lenguaje, agentes y automatizaciones en producción.",
    body: "Cómo integro modelos de lenguaje en webs y productos. RAG con contenido existente, agentes, flujos de n8n, costes reales, errores y las herramientas de IA que uso a diario.",
    seoTitle: "IA en la práctica, agentes y n8n | Pier Gorelli",
    seoDescription: "Experiencias con modelos de lenguaje, RAG, agentes y automatizaciones con n8n en proyectos de clientes.",
  },
  agencies: {
    slug: "ia-para-agencias",
    tagline: "Qué cambia con la IA en una agencia creativa, sin tecnicismos.",
    body: "Casos prácticos para quienes dirigen agencias y equipos de producción. Qué automatizar, qué dejar en manos del equipo y cómo definir una función con IA.",
    seoTitle: "IA para agencias creativas | Pier Gorelli",
    seoDescription: "Casos de uso, flujos de trabajo y consejos para adoptar la IA en agencias creativas.",
  },
  reviews: {
    slug: "resenas",
    tagline: "Libros y herramientas que merecen tu tiempo.",
    body: "Reseñas breves y sinceras de libros y herramientas que influyen en mi trabajo, desde sistemas de diseño hasta ingeniería de IA y trabajo por cuenta propia.",
    seoTitle: "Reseñas de libros y herramientas | Pier Gorelli",
    seoDescription: "Libros y herramientas para desarrolladores y profesionales freelance, sobre diseño, ingeniería de IA y productividad.",
  },
  freelance: {
    slug: "freelance",
    tagline: "Trabajo en remoto contado por alguien que lleva años haciéndolo.",
    body: "Cómo sobrevivir y disfrutar del trabajo freelance en remoto sin perder la cabeza. Clientes, tiempo y herramientas.",
    seoTitle: "Trabajo freelance y en remoto | Pier Gorelli",
    seoDescription: "Experiencias de un freelance desde 2012 sobre clientes, gestión del tiempo y bienestar en el trabajo en remoto.",
    tag: true,
  },
};

export const labels = (lang: Language) => lang === "en" ? PILLARS : {
  dev: "Desarrollo", ai: "IA en la práctica", agencies: "IA para agencias", reviews: "Reseñas", freelance: "Freelance",
};
export const topicsFor = (lang: Language) => lang === "en" ? PILLAR_INFO : spanish;
export const topicUrl = (key: PillarKey, lang: Language) =>
  lang === "en" ? `/blog/topic/${PILLAR_INFO[key].slug}/` : `/es/blog/tema/${spanish[key].slug}/`;

export const postLanguage = (post: Post): Language => post.id.startsWith("es/") ? "es" : "en";
export const postSlug = (post: Post) => post.id.split("/")[1];
export const postKey = (post: Post) => post.data.translationKey ?? postSlug(post);
export const postUrl = (post: Post) => `${postLanguage(post) === "es" ? "/es" : ""}/blog/${postSlug(post)}/`;

export async function getPosts(lang: Language) {
  const posts = await getCollection("blog", (post) => postLanguage(post) === lang);
  if (new Set(posts.map(postKey)).size !== posts.length) throw new Error(`Duplicate translationKey in ${lang}`);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function articlePaths(lang: Language) {
  const posts = await getPosts(lang);
  return posts.map((post, i) => ({
    params: { slug: postSlug(post) },
    props: { post, next: posts[i + 1] ?? posts[0] },
  }));
}

export async function topicPaths(lang: Language) {
  const posts = await getPosts(lang);
  return Array.from(new Set(posts.map(pillarKeyOf)), (key) => ({
    params: { pillar: topicsFor(lang)[key].slug },
    props: { key, posts },
  }));
}

export async function blogPair(path: string) {
  const posts = await getCollection("blog");
  const current = posts.find((p) => postUrl(p) === path);
  const links: Partial<Record<Language, string>> = {};
  if (current) {
    for (const p of posts) if (postKey(p) === postKey(current)) links[postLanguage(p)] = postUrl(p);
  } else {
    for (const key of Object.keys(PILLARS) as PillarKey[]) {
      if (topicUrl(key, "en") !== path && topicUrl(key, "es") !== path) continue;
      for (const p of posts) if (pillarKeyOf(p) === key) links[postLanguage(p)] = topicUrl(key, postLanguage(p));
    }
  }
  return links;
}

export const wordCount = (post: Post) => (post.body ?? "").trim().split(/\s+/).length;
export const readingMinutes = (post: Post) => Math.max(1, Math.ceil(wordCount(post) / 220));

export const formatDate = (d: Date, lang: Language) =>
  d.toLocaleDateString(locales[lang], { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
