import { parse } from '@retorquere/bibtex-parser';
import { z } from 'astro/zod';

const SELF = { lastName: 'Nandi', firstInitial: 'S' } as const;

const PUBTYPES = ['journal', 'chapter', 'proceedings', 'abstract', 'talk'] as const;
export type PubType = (typeof PUBTYPES)[number];

export const PUBTYPE_LABEL: Record<PubType, string> = {
  journal: 'Journal article',
  chapter: 'Book chapter',
  proceedings: 'Conference paper',
  abstract: 'Conference abstract',
  talk: 'Talk',
};

export const PUB_GROUPS = [
  { id: 'journal', label: 'Journal articles', types: ['journal'] },
  { id: 'chapters', label: 'Book chapters', types: ['chapter'] },
  { id: 'conference', label: 'Conference papers', types: ['proceedings'] },
  { id: 'talks', label: 'Talks & abstracts', types: ['abstract', 'talk'] },
] as const satisfies readonly { id: string; label: string; types: readonly PubType[] }[];
export type PubGroupId = (typeof PUB_GROUPS)[number]['id'];

interface Author {
  display: string;
  lastName: string;
  firstName: string;
  isSelf: boolean;
}

export interface Publication {
  key: string;
  bibtype: string;
  pubtype: PubType;
  title: string;
  titleHtml: string;
  authors: Author[];
  year: number;
  month?: number;
  date: string;
  venue?: string;
  series?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  publisher?: string;
  address?: string;
  note?: string;
  isbn?: string;
  doi?: string;
  url?: string;
  selected: boolean;
  topics: string[];
  pdf?: string;
  code?: string;
  data?: string;
  slides?: string;
  summary?: string;
  abstract?: string;
  abstractHtml: string[];
  image?: string;
  imageAlt?: string;
  href: string;
  bibtex: string;
  bibtexClean: string;
}

const httpUrl = z.url({ protocol: /^https?$/ }).optional();
const customFields = z.object({
  pubtype: z.enum(PUBTYPES).optional(),
  selected: z
    .enum(['true', 'false', 'yes', 'no'])
    .optional()
    .transform((v) => v === 'true' || v === 'yes'),
  topic: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(/[,;]\s*/).map((t) => t.trim()).filter(Boolean) : [])),
  pdf: httpUrl.or(z.string().startsWith('/')),
  code: httpUrl,
  data: httpUrl,
  slides: httpUrl.or(z.string().startsWith('/')),
  image: httpUrl.or(z.string().startsWith('/')),
});

const SITE_ONLY_FIELDS = new Set([
  'pubtype',
  'selected',
  'topic',
  'pdf',
  'code',
  'data',
  'slides',
  'summary',
  'image',
  'image_alt',
  'abstract',
]);

function guessPubtype(bibtype: string): PubType {
  switch (bibtype) {
    case 'article':
      return 'journal';
    case 'incollection':
    case 'inbook':
    case 'book':
      return 'chapter';
    case 'inproceedings':
    case 'proceedings':
    case 'conference':
      return 'proceedings';
    case 'misc':
    case 'unpublished':
      return 'abstract';
    default:
      return 'journal';
  }
}

function toAuthor(c: { lastName?: string; firstName?: string; name?: string }): Author {
  const lastName = (c.lastName ?? c.name ?? '').trim();
  const firstName = (c.firstName ?? '').trim();
  const initials = firstName
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((p) => (p.includes('-') ? p.split('-').map((q) => `${q[0]}.`).join('-') : `${p[0]}.`))
    .join(' ');
  const isSelf = lastName === SELF.lastName && firstName.startsWith(SELF.firstInitial);
  return { display: initials ? `${lastName}, ${initials}` : lastName, lastName, firstName, isSelf };
}

const ALLOWED_TAGS = /&lt;(\/?)(i|b|em|strong|sup|sub|sc)&gt;/g;
function safeInline(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(ALLOWED_TAGS, (_m, slash: string, tag: string) =>
      tag === 'sc' ? (slash ? '</span>' : '<span style="font-variant:small-caps">') : `<${slash}${tag}>`,
    );
}
const stripTags = (s: string) => s.replace(/<[^>]+>/g, '');
const paragraphs = (s: string) =>
  s
    .split(/<p>/)
    .map((p) => p.trim())
    .filter(Boolean);

function stripSiteFields(entry: string): string {
  const open = entry.indexOf('{');
  const close = entry.lastIndexOf('}');
  if (open < 0 || close < open) return entry;
  const head = entry.slice(0, open + 1);
  const inner = entry.slice(open + 1, close);
  const parts: string[] = [];
  let depth = 0;
  let quoted = false;
  let start = 0;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === '\\') {
      i++;
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (ch === '"' && depth === 0) quoted = !quoted;
    else if (ch === ',' && depth === 0 && !quoted) {
      parts.push(inner.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(inner.slice(start));
  const [key, ...fields] = parts.map((p) => p.trim()).filter(Boolean);
  const kept = fields.filter((f) => !SITE_ONLY_FIELDS.has(f.split('=')[0]!.trim().toLowerCase()));
  return `${head}${key},\n${kept.map((f) => `  ${f.replace(/\n\s*/g, ' ')}`).join(',\n')}\n}`;
}

export interface ReadOptions {
  topics?: readonly string[];
}

export function readPublications(raw: string, opts: ReadOptions = {}): Publication[] {
  return load(raw, opts).sort(
    (a, b) => b.year - a.year || (b.month ?? 0) - (a.month ?? 0) || a.title.localeCompare(b.title),
  );
}

function load(raw: string, opts: ReadOptions): Publication[] {
  const lib = parse(raw, {
    english: false,
    sentenceCase: false,
    fieldMode: { abstract: 'richtext', summary: 'richtext' },
  });
  if (lib.errors.length) {
    const msgs = lib.errors.map((e) => `  • ${JSON.stringify(e)}`).join('\n');
    throw new Error(`\n✖ publications.bib could not be parsed:\n${msgs}\n`);
  }

  const seen = new Set<string>();
  return lib.entries.map((entry) => {
    const f = entry.fields as Record<string, unknown>;
    const str = (k: string) => (typeof f[k] === 'string' && (f[k] as string).trim() ? (f[k] as string).trim() : undefined);

    if (seen.has(entry.key)) throw new Error(`\n✖ publications.bib: duplicate key "${entry.key}".\n`);
    if (!/^[a-z0-9][a-z0-9_-]*$/i.test(entry.key)) {
      throw new Error(`\n✖ publications.bib: key "${entry.key}" should use only letters, digits, - and _ (it becomes the page URL).\n`);
    }
    seen.add(entry.key);

    const custom = customFields.safeParse({
      pubtype: str('pubtype'),
      selected: str('selected')?.toLowerCase(),
      topic: str('topic'),
      pdf: str('pdf'),
      code: str('code'),
      data: str('data'),
      slides: str('slides'),
      image: str('image'),
    });
    if (!custom.success) {
      throw new Error(`\n✖ publications.bib entry "${entry.key}":\n${z.prettifyError(custom.error)}\n`);
    }
    if (opts.topics) {
      const bad = custom.data.topic.filter((t) => !opts.topics!.includes(t));
      if (bad.length) {
        throw new Error(
          `\n✖ publications.bib entry "${entry.key}": topic "${bad.join('", "')}" is not a research theme. ` +
            `Use one of: ${opts.topics.join(', ')} (the file names in src/content/research/)\n`,
        );
      }
    }

    const rawTitle = str('title');
    const year = Number.parseInt(str('year') ?? str('date') ?? '', 10);
    if (!rawTitle) throw new Error(`\n✖ publications.bib entry "${entry.key}" has no title.\n`);
    if (!Number.isFinite(year)) throw new Error(`\n✖ publications.bib entry "${entry.key}" needs a year = {YYYY}.\n`);
    const monthNum = Number.parseInt(str('month') ?? str('date')?.slice(5, 7) ?? '', 10);
    const month = monthNum >= 1 && monthNum <= 12 ? monthNum : undefined;

    const authors = (Array.isArray(f.author) ? f.author : []).map(toAuthor);
    const publisher = Array.isArray(f.publisher) ? (f.publisher as string[]).join(', ') : str('publisher');
    const address = Array.isArray(f.address) ? (f.address as string[]).join(', ') : str('address');
    const abstractRich = str('abstract');
    const summaryRich = str('summary');

    return {
      key: entry.key,
      bibtype: entry.type,
      pubtype: custom.data.pubtype ?? guessPubtype(entry.type),
      title: stripTags(rawTitle),
      titleHtml: safeInline(rawTitle),
      authors,
      year,
      month,
      date: month ? `${year}-${String(month).padStart(2, '0')}` : String(year),
      venue: str('journal') ?? str('journaltitle') ?? str('booktitle') ?? str('howpublished') ?? str('eventtitle'),
      series: str('series'),
      volume: str('volume'),
      issue: str('number') ?? str('issue'),
      pages: str('pages')?.replace(/--/g, '–'),
      publisher,
      address,
      note: str('note') && stripTags(str('note')!),
      isbn: str('isbn'),
      doi: str('doi')?.replace(/^https?:\/\/(dx\.)?doi\.org\//, ''),
      url: str('url'),
      selected: custom.data.selected,
      topics: custom.data.topic,
      pdf: custom.data.pdf,
      code: custom.data.code,
      data: custom.data.data,
      slides: custom.data.slides,
      summary: summaryRich && paragraphs(summaryRich).map(stripTags).join('\n\n'),
      abstract: abstractRich && paragraphs(abstractRich).map(stripTags).join('\n\n'),
      abstractHtml: abstractRich ? paragraphs(abstractRich).map(safeInline) : [],
      image: custom.data.image,
      imageAlt: str('image_alt'),
      href: `/publications/${entry.key}/`,
      bibtex: entry.input.trim(),
      bibtexClean: stripSiteFields(entry.input.trim()),
    } satisfies Publication;
  });
}

export function authorSep(i: number, n: number): string {
  return i < n - 2 ? ', ' : i === n - 2 ? ' & ' : '';
}

function formatAuthorsApa(authors: Author[]): string {
  const names = authors.map((a) => a.display);
  if (names.length <= 1) return names.join('');
  if (names.length === 2) return `${names[0]}, & ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, & ${names.at(-1)}`;
}

export function formatCitation(p: Publication): { html: string; text: string } {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const authors = formatAuthorsApa(p.authors);
  const title = p.title.replace(/[.?!]$/, '');
  const titleEnd = /[?!]$/.test(p.title) ? p.title.slice(-1) : '.';
  const doi = p.doi ? `https://doi.org/${p.doi}` : p.url;
  let htmlTail = '';
  let textTail = '';
  if (p.pubtype === 'journal' && p.venue) {
    const vol = p.volume ? `, <i>${esc(p.volume)}</i>${p.issue ? `(${esc(p.issue)})` : ''}` : '';
    const volT = p.volume ? `, ${p.volume}${p.issue ? `(${p.issue})` : ''}` : '';
    htmlTail = `<i>${esc(p.venue)}</i>${vol}${p.pages ? `, ${esc(p.pages)}` : ''}.`;
    textTail = `${p.venue}${volT}${p.pages ? `, ${p.pages}` : ''}.`;
  } else if ((p.pubtype === 'chapter' || p.pubtype === 'proceedings') && p.venue) {
    const pages = p.pages ? ` (pp. ${p.pages})` : '';
    const pub = p.publisher ? ` ${p.publisher}.` : '';
    htmlTail = `In <i>${esc(p.venue)}</i>${esc(pages)}.${esc(pub)}`;
    textTail = `In ${p.venue}${pages}.${pub}`;
  } else if (p.venue) {
    const extra = [p.note, p.address].filter(Boolean).join(', ');
    htmlTail = `${esc(p.venue)}${extra ? `, ${esc(extra)}` : ''}.`;
    textTail = `${p.venue}${extra ? `, ${extra}` : ''}.`;
  }
  const head = `${authors} (${p.year}). `;
  const html = `${esc(head)}${esc(title)}${titleEnd} ${htmlTail}${doi ? ` <a href="${esc(doi)}">${esc(doi)}</a>` : ''}`;
  const text = `${head}${title}${titleEnd} ${textTail}${doi ? ` ${doi}` : ''}`;
  return { html: html.replace(/\s+/g, ' ').trim(), text: text.replace(/\s+/g, ' ').trim() };
}

export function venueDetails(p: Publication): string {
  const vol = p.volume && (p.issue ? `${p.volume}(${p.issue})` : p.volume);
  const pages = p.pages && (p.pubtype === 'chapter' || p.pubtype === 'proceedings') && /–/.test(p.pages) ? `pp. ${p.pages}` : p.pages;
  return [vol, pages, p.note].filter(Boolean).join(', ');
}
