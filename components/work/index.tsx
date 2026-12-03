import { WorkItem } from "./work-item";
import { WorkModeContext } from "./mode-context";
import WorkModeToggle from "./mode-toggle";
import { sanityFetch, type DynamicFetchOptions } from "@/sanity/lib/live";
import { defineQuery, stegaClean } from "next-sanity";
import type { PROJECTS_QUERY_RESULT } from "@/sanity.types";
import { cacheTag } from "next/cache";

export type Project = NonNullable<NonNullable<PROJECTS_QUERY_RESULT>[number]>;

export const PROJECTS_QUERY =
  defineQuery(`*[_id == "homePage"][0].selectedWork[]-> {
  _id,
  lead,
  link,
  screenshotOrientation,
  stack,
  tint,
  title,
  year,
  layers[] {
    _key,
    title, 
    shortTitle,
    description,
    "lqip": image.asset->metadata.lqip,
    "width": image.asset->metadata.dimensions.width,
    "height": image.asset->metadata.dimensions.height,
    image,
  },
}`);
export default async function Work(options: DynamicFetchOptions) {
  "use cache";
  cacheTag("homePage", "project");

  const { data } = await sanityFetch({ query: PROJECTS_QUERY, ...options });
  const projects = (data ?? []).filter((p) => p !== null);

  return (
    <WorkModeContext>
      <section id="work" className="py-16">
        <div className="flex items-center justify-between sticky top-0 bg-bg z-10 py-4">
          <h2 className="font-mono text-sm text-ink-muted">Selected work</h2>
          <WorkModeToggle />
        </div>
        <hr className="my-4 border-line" />

        {projects.map((project, index) => (
          <WorkItem
            key={project._id}
            {...project}
            // Stega-encoded strings break the "portrait" comparison and the tint CSS variable
            screenshotOrientation={stegaClean(project.screenshotOrientation)}
            tint={stegaClean(project.tint)}
            index={index}
            eager={index === 0}
          />
        ))}
      </section>
    </WorkModeContext>
  );
}
