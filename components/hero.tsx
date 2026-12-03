import { Download, Mail } from "lucide-react";
import { defineQuery } from "next-sanity";

import { button } from "./button";
import { cacheTag } from "next/cache";
import RichText from "./rich-text";
import { sanityFetch, type DynamicFetchOptions } from "@/sanity/lib/live";

const HERO_QUERY = defineQuery(`*[_id == "homePage" && _type == "homePage"][0]{
  title,
  subtitle,
  lead
}`);

export default async function Hero(options: DynamicFetchOptions) {
  "use cache";
  cacheTag("homePage");

  const { data: hero } = await sanityFetch({ query: HERO_QUERY, ...options });

  return (
    <section className="py-12">
      {hero?.subtitle && (
        <div className="flex items-center gap-2 mb-6">
          <span className="inline-block size-2 rounded-full bg-ink-muted" />
          <span className="text-ink-muted text-md font-mono">
            {hero.subtitle}
          </span>
        </div>
      )}
      <h1 className="text-6xl md:text-8xl lg:text-9xl font-display font-light tracking-tight">
        {hero?.title || "Will Hawks"}
      </h1>
      {hero?.lead && (
        <div className="text-xl text-ink-muted w-xl max-w-full leading-relaxed mt-8">
          <RichText>{hero.lead}</RichText>
        </div>
      )}

      <div className="flex gap-4 mt-10">
        <a href="mailto:willkhawks@gmail.com" className={button()}>
          <Mail className="size-4" /> Email me
        </a>
        <a
          href="/Will-Hawks-Resume.pdf"
          download
          className={button({ intent: "secondary" })}
        >
          <Download className="size-4" /> Resume
        </a>
      </div>
    </section>
  );
}
