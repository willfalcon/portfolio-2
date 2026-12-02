import { client } from "@/sanity/lib/client";
import { defineQuery } from "next-sanity";
import type { EXPERIENCE_QUERY_RESULT } from "@/sanity.types";

type Experience = NonNullable<EXPERIENCE_QUERY_RESULT>[number];

export const EXPERIENCE_QUERY =
  defineQuery(`*[_type == "experience"] | order(startYear desc) {
  _id,
  company,
  role,
  startYear,
  endYear
}`);

export default async function Experience() {
  "use cache";
  const experience = await client.fetch(EXPERIENCE_QUERY);

  return (
    <section id="experience" className="py-16">
      <h2 className="font-mono text-sm text-ink-muted">Experience</h2>
      <hr className="my-4 border-line" />
      <ul>
        {experience.map((exp: Experience, index: number) => (
          <li
            key={index}
            className="md:flex items-center justify-between border-b border-line py-4"
          >
            <p className="text-lg">
              {exp.company}
              <span className="text-ink-muted"> - {exp.role}</span>
            </p>
            <p className="text-ink-subtle">
              {exp.startYear} - {exp.endYear || "Current"}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
