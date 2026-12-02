import { CaseIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

export const project = defineType({
  name: 'project',
  type: 'document',
  icon: CaseIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'lead',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'stack',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'year',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'link',
      type: 'url',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tint',
      type: 'string',
      description: 'Accent color for the index, active layer and link arrow',
      options: {
        list: [
          { title: 'Green', value: 'green' },
          { title: 'Rose', value: 'rose' },
          { title: 'Blue', value: 'blue' },
        ],
        layout: 'radio',
      },
      initialValue: 'green',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'screenshotOrientation',
      type: 'string',
      description: 'Portrait for phone screenshots, landscape for desktop',
      options: {
        list: [
          { title: 'Landscape', value: 'landscape' },
          { title: 'Portrait', value: 'portrait' },
        ],
        layout: 'radio',
      },
      initialValue: 'landscape',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'layers',
      type: 'array',
      of: [defineArrayMember({ type: 'projectLayer' })],
      validation: (rule) => rule.required().min(1).max(4),
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'year', media: 'layers.0.image' },
  },
})
