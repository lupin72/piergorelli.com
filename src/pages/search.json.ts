import { languageOf } from "../i18n/routes";
import type { APIRoute } from "astro";
import { getPosts, pillarOf, postUrl } from "../lib/blog";

export const GET: APIRoute = async (context) => {
  const lang = languageOf(context.url.pathname);
  const posts = await getPosts(lang);
  const index = posts.map((p) => ({ title: p.data.title, url: postUrl(p), pillar: pillarOf(p) }));
  return new Response(JSON.stringify(index), { headers: { "Content-Type": "application/json" } });
};
