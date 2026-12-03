import { type SchemaTypeDefinition } from "sanity";

import { blockContent } from "./blockContent";
import { experience } from "./experience";
import { homePage } from "./homePage";
import { project } from "./project";
import { projectLayer } from "./projectLayer";

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [blockContent, homePage, project, projectLayer, experience],
};
