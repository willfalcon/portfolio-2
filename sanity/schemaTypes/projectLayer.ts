import { ImageIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

// One screenshot of a project, with the feature it shows.
export const projectLayer = defineType({
  name: "projectLayer",
  type: "object",
  icon: ImageIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "shortTitle",
      type: "string",
      description: "Used in the tabs under the screenshots",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "image",
      type: "image",
      validation: (rule) => rule.required(),
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alternative text",
          validation: (rule) => rule.required(),
        }),
      ],
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "shortTitle", media: "image" },
  },
});
