import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { existsSync } from 'node:fs';
import index from './data/publicationIndex.json';
import { researchAreas } from './data/researchAreas';

const bilingual = z.object({ en: z.string(), hy: z.string() });
const name = z.string().trim().min(1);
const people = defineCollection({
  // Keep the filename as the collection key so duplicate route slugs can be diagnosed.
  loader: glob({ base: './src/content/people', pattern: '*.md', generateId: ({ entry }) => entry }),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    authorId: z.string().refine(id => Object.hasOwn(index.authors, id), 'Unknown publication authorId').nullish(),
    group: z.enum(['head', 'researcher', 'phd', 'masters', 'undergraduate', 'alumni']),
    order: z.number().int().nonnegative(),
    active: z.boolean().default(true),
    showInPublicationFilter: z.boolean().default(false),
    name: z.object({ en: name, hy: name }),
    position: bilingual.optional(),
    degree: bilingual.optional(),
    photo: z.string().regex(/^\/images\/people\/[\w.-]+\.(?:jpe?g|png|webp|avif)$/i)
      .refine(path => existsSync('public' + path), 'Photograph missing from public/images/people').optional(),
    photoPosition: z.string().regex(/^\d{1,3}% \d{1,3}%$/, 'Use two percentages, e.g. 50% 30%').optional(),
    email: z.email().optional(),
    profiles: z.record(z.string(), z.url({ protocol: /^https?$/ })).optional(),
    researchAreas: z.array(z.string().refine(slug => researchAreas.some(a => a.slug === slug), 'Unknown research area')).default([]),
    biography: bilingual.optional(),
    methods: bilingual.optional(),
    education: z.array(bilingual).optional(),
    experience: z.array(bilingual).optional(),
    awards: z.array(bilingual).optional(),
    projects: z.array(bilingual).optional(),
  }),
});
export const collections = { people };
