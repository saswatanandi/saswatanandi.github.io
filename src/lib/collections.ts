import { getCollection, type CollectionEntry } from 'astro:content';
import { parse } from 'yaml';
import softwareYaml from '../data/software.yaml?raw';
import { listIds } from './yaml-loader';

const visible = (draft: boolean) => import.meta.env.DEV || !draft;

export async function getPosts(): Promise<CollectionEntry<'blog'>[]> {
  const posts = await getCollection('blog', ({ data }) => visible(data.draft));
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getReading(): Promise<CollectionEntry<'reading'>[]> {
  const items = await getCollection('reading', ({ data }) => visible(data.draft));
  const notes = await getCollection('readingNotes');
  const noteIds = new Set(notes.map((n) => n.id));
  for (const r of items) {
    if (r.data.note && !noteIds.has(r.data.note)) {
      throw new Error(
        `\n✖ src/data/reading.yaml: "${r.data.title}" has note: ${r.data.note}, but there is no file ` +
          `src/content/reading/notes/${r.data.note}.md. Check the spelling or add the file.\n`,
      );
    }
  }
  const posts = await getCollection('blog');
  const postIds = new Set(posts.map((p) => p.id));
  for (const r of items) {
    if (r.data.post && !postIds.has(r.data.post)) {
      throw new Error(
        `\n✖ src/data/reading.yaml: "${r.data.title}" has post: ${r.data.post}, but there is no blog post ` +
          `src/content/blog/${r.data.post}/. Check the spelling (it is the post's folder name).\n`,
      );
    }
  }
  const hiddenPosts = new Set(posts.filter((p) => !visible(p.data.draft)).map((p) => p.id));
  const linked = new Set(items.map((r) => r.data.note).filter(Boolean));
  for (const n of notes) {
    if (!n.data.draft && !linked.has(n.id)) {
      throw new Error(
        `\n✖ src/content/reading/notes/${n.id}.md is not linked from any entry in src/data/reading.yaml. ` +
          `Add "note: ${n.id}" to the paper's entry (or set draft: true in the note).\n`,
      );
    }
  }
  const hiddenNotes = new Set(notes.filter((n) => !visible(n.data.draft)).map((n) => n.id));
  const withLinks = items.map((r) => {
    let data = r.data;
    if (data.note && hiddenNotes.has(data.note)) data = { ...data, note: undefined };
    if (data.post && hiddenPosts.has(data.post)) data = { ...data, post: undefined };
    return data === r.data ? r : { ...r, data };
  });
  return withLinks.sort((a, b) => b.data.read.localeCompare(a.data.read) || a.data.title.localeCompare(b.data.title));
}

export async function getReadingNotes(): Promise<{ entry: CollectionEntry<'reading'>; note: CollectionEntry<'readingNotes'> }[]> {
  const items = await getReading();
  const notes = await getCollection('readingNotes', ({ data }) => visible(data.draft));
  const byId = new Map(notes.map((n) => [n.id, n]));
  return items.flatMap((entry) => {
    const note = entry.data.note ? byId.get(entry.data.note) : undefined;
    return note ? [{ entry, note }] : [];
  });
}

export async function getNews(): Promise<CollectionEntry<'news'>[]> {
  const items = await getCollection('news', ({ data }) => visible(data.draft));
  return items.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getThemes(): Promise<CollectionEntry<'research'>[]> {
  const items = await getCollection('research');
  return items.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export async function getSoftware(): Promise<CollectionEntry<'software'>[]> {
  const items = await getCollection('software');
  const pages = new Set((await getCollection('softwarePages')).map((p) => p.id));
  for (const s of items) {
    if (s.data.page && !pages.has(s.id)) {
      throw new Error(
        `\n✖ src/data/software.yaml: ${s.data.name} has page: true, but src/content/software/${s.id}.md does not exist.\n`,
      );
    }
  }
  // getCollection() does not preserve YAML order; sort by file position.
  const position = new Map(listIds(parse(softwareYaml) ?? []).map((id, i) => [id, i]));
  const at = (s: CollectionEntry<'software'>) => position.get(s.id) ?? Infinity;
  return items.sort((a, b) => Number(b.data.featured) - Number(a.data.featured) || at(a) - at(b));
}

export const READING_TYPE_LABEL = { paper: 'Paper', blog: 'Blog', report: 'Report', book: 'Book' } as const;

export const READING_TYPE_ACTION = {
  paper: 'Read the paper',
  blog: 'Read the post',
  report: 'Read the report',
  book: 'Read the book',
} as const;

export const readingSource = (d: CollectionEntry<'reading'>['data']) =>
  [d.authors, d.venue, d.year].filter(Boolean).join(' · ');

export const readingNoteLink = (r: CollectionEntry<'reading'>): { href: string; label: string } | undefined =>
  r.data.note
    ? { href: `/reading/${r.data.note}/`, label: 'Read note' }
    : r.data.post
      ? { href: `/blog/${r.data.post}/`, label: 'Read post' }
      : undefined;

export const readingHref = (r: CollectionEntry<'reading'>) =>
  r.data.doi ? `https://doi.org/${r.data.doi}` : r.data.url;
