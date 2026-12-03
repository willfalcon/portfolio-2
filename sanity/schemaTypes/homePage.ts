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
    defineField({
      name: "email",
      type: "string",
    }),
    defineField({
      name: "resume",
      type: "file",
      options: {
        accept: ".pdf",
      },
    }),
    defineField({
      name: "links",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "label",
              type: "string",
            }),
            defineField({
              name: "url",
              type: "url",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "location",
      type: "string",
    }),
    defineField({
      name: "timeZone",
      type: "string",
      // IANA names, as accepted by Date#toLocaleTimeString's timeZone option
      options: { list: Intl.supportedValuesOf("timeZone") },
      initialValue: "America/Chicago",
    }),
  ],
  preview: {
    prepare: () => ({ title: "Home page" }),
  },
});
