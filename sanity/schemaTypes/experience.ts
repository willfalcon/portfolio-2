import { UserIcon } from '@sanity/icons'
import { defineField, defineType } from 'sanity'

export const experience = defineType({
  name: 'experience',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({
      name: 'company',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'startYear',
      type: 'number',
      validation: (rule) => rule.required().integer(),
    }),
    defineField({
      name: 'endYear',
      type: 'number',
      description: 'Leave empty for a current role',
      validation: (rule) =>
        rule.integer().custom((endYear, { document }) => {
          const startYear = document?.startYear as number | undefined
          if (endYear && startYear && endYear < startYear) {
            return 'End year must be after the start year'
          }
          return true
        }),
    }),
  ],
  orderings: [
    {
      title: 'Most recent',
      name: 'startYearDesc',
      by: [{ field: 'startYear', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      company: 'company',
      role: 'role',
      startYear: 'startYear',
      endYear: 'endYear',
    },
    prepare: ({ company, role, startYear, endYear }) => ({
      title: company,
      subtitle: `${role} · ${startYear} - ${endYear ?? 'present'}`,
    }),
  },
})
