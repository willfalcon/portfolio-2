import { type SchemaTypeDefinition } from 'sanity'

import { experience } from './experience'
import { homePage } from './homePage'
import { project } from './project'
import { projectLayer } from './projectLayer'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [homePage, project, projectLayer, experience],
}
