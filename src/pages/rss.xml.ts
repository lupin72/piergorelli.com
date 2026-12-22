import { languageOf } from "../i18n/routes";
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPosts, pillarOf, postUrl } from "../lib/blog";

export async function GET(context: APIContext) {
  const lang = languageOf(context.url.pathname);
  const posts = await getPosts(lang);
  return rss({
    title: "Pier Gorelli | Blog",
    customData: `<language>${lang}</language>`,
    description: lang === "es" ? "Desarrollo web, IA en la práctica e IA para agencias creativas." : "Web development, AI in practice and AI for creative agencies.",
    site: new URL(lang === "es" ? "/es/" : "/", context.site),
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: new URL(postUrl(p), context.site).href,
      categories: [pillarOf(p), ...(p.data.tags ?? [])],
    })),
  });
}
