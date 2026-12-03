import { HomeIcon } from "@sanity/icons";
import { defineArrayMember, defineField, defineType } from "sanity";

// Singleton: see sanity/structure.ts
export const homePage = defineType({
  name: "homePage",
  type: "document",
  icon: HomeIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subtitle",
      type: "string",
    }),
    defineField({
      name: "lead",
      type: "blockContent",
    }),
    defineField({
      name: "selectedWork",
      type: "array",
      description: "Projects shown on the home page, in order",
      of: [defineArrayMember({ type: "reference", to: [{ type: "project" }] })],
      validation: (rule) => rule.unique(),
    }),
  ],
  preview: {
    prepare: () => ({ title: "Home page" }),
  },
});
