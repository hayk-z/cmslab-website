import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { existsSync } from 'node:fs';
import index from './data/publicationIndex.json';
import { researchAreas } from './data/researchAreas';

const bilingual = z.object({ en: z.string(), hy: z.string() });
const name = z.string().trim().min(1);
const profiles = z.record(z.string(), z.url({ protocol: /^https?$/ })).optional();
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
    photo: z.string().regex(/^\/images\/people\/[\w.-]+\.(?:jpe?g|png|webp|avif|svg)$/i)
      .refine(path => existsSync('public' + path), 'Photograph missing from public/images/people').optional(),
    photoPosition: z.string().regex(/^\d{1,3}% \d{1,3}%$/, 'Use two percentages, e.g. 50% 30%').optional(),
    email: z.email().optional(),
    profiles,
    researchAreas: z.array(z.string().refine(slug => researchAreas.some(a => a.slug === slug), 'Unknown research area')).default([]),
    biography: bilingual.optional(),
    researchInterests: z.array(bilingual).optional(),
    methods: bilingual.optional(),
    education: z.array(bilingual).optional(),
    experience: z.array(bilingual).optional(),
    awards: z.array(bilingual).optional(),
    projects: z.array(bilingual).optional(),
  }),
});
const projectSlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '*.md', generateId: ({ entry }) => entry }),
  schema: z.object({
    slug: projectSlug,
    title: z.object({ en: name, hy: name }),
    kind: z.enum(['research', 'postdoc', 'training', 'infrastructure']),
    status: z.enum(['ongoing', 'archived']),
    grantId: z.string().nullish(),
    period: bilingual.optional(),
    years: z.object({ start: z.number().int(), end: z.number().int() })
      .refine(range => range.end >= range.start, 'End year must follow or equal start year').optional(),
    program: bilingual.optional(),
    programUrl: z.url({ protocol: /^https?$/ }).optional(),
    funder: bilingual.optional(),
    sortYear: z.number().int().nullish(),
    leadId: projectSlug.nullish(),
    memberIds: z.array(projectSlug).default([]),
    visible: z.boolean().default(true),
    researchAreas: z.array(z.string().refine(slug => researchAreas.some(a => a.slug === slug), 'Unknown research area')).default([]),
    publicationKeys: z.array(z.string()).default([]),
  }),
});
const collaborators = defineCollection({
  loader: glob({ base: './src/content/collaborators', pattern: '*.md' }),
  schema: z.object({
    slug: projectSlug,
    order: z.number().int().nonnegative(),
    name: z.object({ en: name, hy: name }),
    role: bilingual,
    position: bilingual,
    affiliation: bilingual,
    profiles,
    profileUrl: z.url({ protocol: /^https$/ }),
    photo: z.string().regex(/^\/images\/collaborators\/(?:preview\/)?[\w-]+\.(?:jpe?g|png|webp)$/i).optional(),
    photoSource: z.url({ protocol: /^https?$/ }).optional(),
  }),
});
// Each article directory holds two localized Markdown bodies and one shared publication record.
const editorial = z.object({
  date: z.iso.date(),
  category: z.enum(['publications', 'conferences', 'grants', 'awards', 'labLife', 'announcements']),
  featured: z.boolean().default(false),
  draft: z.boolean().default(true),
  cover: z.string().regex(/^\/images\/news\/[\w.-]+\.(?:jpe?g|png|webp|avif)$/i)
    .refine(path => existsSync('public' + path), 'Missing news cover image').optional(),
  externalUrl: z.url({ protocol: /^https?$/ }).optional(),
});
const news = defineCollection({
  loader: glob({ base: './src/content/news', pattern: '*/*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({ title: name, summary: name, caption: z.string().optional(), publication: editorial.optional() }),
});
const vacancies = defineCollection({
  loader: glob({ base: './src/content/vacancies', pattern: '*.md' }),
  schema: z.object({ title: z.object({ en: name, hy: name }), description: z.object({ en: name, hy: name }), active: z.boolean().default(false) }),
});
export const collections = { people, projects, collaborators, news, vacancies };
