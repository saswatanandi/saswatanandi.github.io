import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { fillFromCache } from './lib/reading-meta';
import { slugify, yamlLoader } from './lib/yaml-loader';
import {
  blogSchema,
  newsSchema,
  readingNoteSchema,
  readingSchema,
  researchSchema,
  softwarePageSchema,
  softwareSchema,
} from './schemas/content';

const blog = defineCollection({
  loader: glob({
    base: './src/content/blog',
    pattern: '**/*.md',
    generateId: ({ entry }) =>
      entry
        .replace(/\/index(\.ipynb)?\.md$/, '')
        .replace(/\.md$/, '')
        .toLowerCase(),
  }),
  schema: blogSchema,
});

const readingNotes = defineCollection({
  loader: glob({ base: './src/content/reading/notes', pattern: '**/*.md' }),
  schema: readingNoteSchema,
});

const softwarePages = defineCollection({
  loader: glob({ base: './src/content/software', pattern: '*.md' }),
  schema: softwarePageSchema,
});

const research = defineCollection({
  loader: glob({ base: './src/content/research', pattern: '*.md' }),
  schema: researchSchema,
});

const news = defineCollection({
  loader: yamlLoader({
    path: 'src/data/news.yaml',
    id: (item, i) => `${String(item.date ?? 'undated')}-${i + 1}`,
  }),
  schema: newsSchema,
});

const reading = defineCollection({
  loader: yamlLoader({
    path: 'src/data/reading.yaml',
    id: (item, i) => {
      for (const key of ['title', 'doi', 'url']) {
        const v = item[key];
        if (typeof v === 'string' && v.trim()) return slugify(v);
      }
      return String(i + 1);
    },
    prepare: fillFromCache('.cache/reading-meta.json'),
  }),
  schema: readingSchema,
});

const software = defineCollection({
  loader: yamlLoader({ path: 'src/data/software.yaml' }),
  schema: softwareSchema,
});

export const collections = { blog, readingNotes, research, news, reading, software, softwarePages };
