import {
  defineLocations,
  type PresentationPluginOptions,
} from "sanity/presentation";

export const resolve: PresentationPluginOptions["resolve"] = {
  locations: {
    // Key is the document type name from schema
    homePage: defineLocations({
      select: {
        title: "title",
        slug: "/",
      },
      resolve: (doc) => ({
        locations: [
          {
            title: doc?.title || "Untitled",
            href: "/",
          },
        ],
      }),
    }),
  },
};
