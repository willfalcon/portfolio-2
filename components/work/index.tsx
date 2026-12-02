import { WorkItem } from "./work-item";
import { WorkModeContext } from "./mode-context";
import WorkModeToggle from "./mode-toggle";
import { client } from "@/sanity/lib/client";
import { defineQuery } from "next-sanity";
import type { PROJECTS_QUERY_RESULT } from "@/sanity.types";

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
    image {...},
  },
}`);
export default async function Work() {
  "use cache";
  const projects = ((await client.fetch(PROJECTS_QUERY)) ?? []).filter(
    (p) => p !== null,
  );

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
            index={index}
            eager={index === 0}
          />
        ))}

        {/* <WorkItem {...mdhs} index={0} tint="green" />
        <WorkItem {...m2l} index={1} tint="rose" />
        <WorkItem {...skwahdle} index={2} tint="blue" /> */}
      </section>
    </WorkModeContext>
  );
}
