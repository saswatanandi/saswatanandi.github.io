import { z } from 'astro/zod';
import type { SchemaContext } from 'astro:content';

export const TOPICS: string[] = Object.keys(import.meta.glob('../content/research/*.md'))
  .map((p) => p.split('/').pop()!.replace(/\.md$/, ''))
  .sort();
const url = z.url({ protocol: /^https?$/, error: 'must be a full URL starting with https://' });
const tags = z.array(z.string().trim().toLowerCase().min(1)).default([]);
const yearMonth = z
  .union([z.date(), z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'use YYYY-MM or YYYY-MM-DD')])
  .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 7) : v.slice(0, 7)));

export const blogSchema = ({ image }: SchemaContext) =>
  z
    .object({
      title: z.string().min(1),
      description: z.string().min(1).max(300),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      tags,
      series: z.string().optional(),
      draft: z.boolean().default(false),
      cover: image().optional(),
      cover_alt: z.string().optional(),
      social_image: image().optional(),
      social_image_alt: z.string().optional(),
      share: z.boolean().default(true),
      toc: z.boolean().default(true),
      comments: z.boolean().default(true),
    })
    .strict()
    .refine((d) => !d.cover || !!d.cover_alt, {
      error: 'cover_alt: describe the cover picture in a sentence (for screen readers)',
      path: ['cover_alt'],
    });

export const readingNoteSchema = z
  .object({
    title: z.string().min(1).optional(),
    date: z.coerce.date().optional(),
    tags: z
      .unknown()
      .refine(() => false, { error: 'put tags on the entry in src/data/reading.yaml, not in the note' })
      .optional(),
    draft: z.boolean().default(false),
  })
  .strict();

export const FIGURE_COMPONENTS = ['cwis-pipeline'] as const;
const figure = z
  .string()
  .trim()
  .refine((v) => /\.(svg|png|jpe?g|webp|avif)$/i.test(v) || (FIGURE_COMPONENTS as readonly string[]).includes(v), {
    error: `image must be a file name ending in .svg, .png, .jpg, .webp or .avif (put the file in src/assets/research/), or one of: ${FIGURE_COMPONENTS.join(', ')}`,
  });
const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === '' || /^https?:\/\//.test(v) || v.startsWith('/'), {
    error: 'url must start with https:// or / (or leave it empty for no link)',
  })
  .optional()
  .transform((v) => v || undefined);

export const researchSchema = z
  .object({
    title: z.string().min(1),
    order: z.number().int().default(99),
    summary: z.string().min(1).max(320),
    image: figure,
    image_alt: z.string().min(10, 'image_alt: describe the picture in a sentence'),
    image_caption: z.string().optional(),
    figures: z
      .array(
        z
          .object({
            image: figure,
            alt: z.string().min(10, 'figures[].alt: describe the picture in a sentence'),
            caption: z.string().optional(),
          })
          .strict(),
      )
      .default([]),
    thumbnail: figure.optional(),
    collaborators: z
      .array(z.object({ name: z.string().min(1), affiliation: z.string().optional(), url: optionalUrl }).strict())
      .default([]),
    funding: z.array(z.string().min(1)).default([]),
  })
  .strict();

export const newsSchema = z
  .object({
    date: z.coerce.date({ error: 'date must look like 2026-03-14' }),
    text: z.string().min(1),
    link: url.or(z.string().startsWith('/')).optional(),
    draft: z.boolean().default(false),
  })
  .strict();

export const READING_TYPES = ['paper', 'blog', 'report', 'book'] as const;

export const readingSchema = z
  .object({
    type: z
      .enum(READING_TYPES, { error: 'type must be paper, blog, report or book (or leave it out for a paper)' })
      .default('paper'),
    title: z.string().min(1).optional(),
    authors: z.string().min(1).optional(),
    venue: z.string().min(1).optional(),
    year: z.number({ error: 'year must be a number like 2024 (no quotes)' }).int().min(1800).max(2100).optional(),
    doi: z
      .string()
      .trim()
      .regex(/^10\.\d{4,9}\/\S+$/, 'doi should look like 10.1029/2024WR012345 (no https://doi.org/ prefix)')
      .optional(),
    url: url.optional(),
    read: yearMonth,
    tags,
    why: z.string().min(1),
    note: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, 'note is the note file name without .md, e.g. beven-2006 (lowercase, digits, hyphens)')
      .optional(),
    post: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, 'post is the blog post folder name, e.g. equifinality-manifesto (lowercase, digits, hyphens)')
      .optional(),
    must_read: z.boolean({ error: 'must_read: write true (or leave the line out)' }).default(false),
    draft: z.boolean().default(false),
  })
  .strict()
  .refine((d) => !!d.doi || !!d.url, {
    error: 'add a doi (like 10.1029/2024WR012345) or, if there is none, a url (https://...) and a title',
    path: ['doi'],
  })
  .refine((d) => !!d.doi || !!d.title, {
    error: 'title: an entry without a doi needs a title',
    path: ['title'],
  })
  .transform((d) => ({ ...d, title: d.title ?? (d.doi ? `doi:${d.doi}` : (d.url ?? 'Untitled')) }));

export const softwarePageSchema = z
  .object({
    updated: z.coerce.date().optional(),
    description: z.string().max(300).optional(),
  })
  .strict();

const doi = z
  .string()
  .trim()
  .regex(/^10\.\d{4,9}\/\S+$/, 'doi should look like 10.1016/j.envsoft.2023.105869 (no https://doi.org/ prefix)');

export const softwareSchema = z
  .object({
    name: z.string().min(1),
    kind: z
      .enum(['package', 'dashboard'], { error: 'kind must be package or dashboard (or leave it out for a package)' })
      .default('package'),
    subtitle: z.string().min(1).optional(),
    slug: z
      .string()
      .regex(/^[a-z0-9-]+$/, 'slug: lowercase letters, digits and hyphens only')
      .optional(),
    tagline: z.string().min(1).optional(),
    description: z.string().min(1),
    repo: url.optional(),
    docs: url.optional(),
    pypi: z.string().optional(),
    website: url.optional(),
    language: z.string().optional(),
    license: z.string().optional(),
    version: z.string().optional(),
    status: z.string().optional(),
    featured: z.boolean().default(false),
    page: z.boolean().default(false),
    install: z.array(z.string().min(1)).default([]),
    snippet: z.string().optional(),
    stats: z
      .object({
        stars: z.number().int().nonnegative().nullable().default(null),
        downloads: z.number().int().nonnegative().nullable().default(null),
        downloads_label: z.string().default('downloads'),
        as_of: z.coerce.date({ error: 'as_of must look like 2026-09-28' }).nullable().default(null),
      })
      .strict()
      .default({ stars: null, downloads: null, downloads_label: 'downloads', as_of: null }),
    citation: z
      .object({
        text: z.string().min(1),
        doi: doi.optional(),
        bib: z.string().optional(),
        software_doi: doi.optional(),
      })
      .strict()
      .optional(),
    links: z.array(z.object({ label: z.string().min(1), url }).strict()).default([]),
  })
  .strict()
  .refine((d) => d.kind !== 'dashboard' || !!d.website, {
    error: 'a dashboard (kind: dashboard) needs website: its full https:// address',
    path: ['website'],
  });
