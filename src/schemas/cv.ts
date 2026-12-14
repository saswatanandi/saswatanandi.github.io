import { z } from 'astro/zod';

const blank = (v: unknown) => (v === '' || v === null ? undefined : v);

const text = z.preprocess(blank, z.string().trim().min(1).optional());
const req = (what: string) => z.string({ error: `${what} is required` }).trim().min(1, `${what} is required`);

const url = z.preprocess(
  blank,
  z
    .string()
    .trim()
    .refine((v) => /^https?:\/\/\S+$/.test(v) || v.startsWith('/'), {
      error: 'must be a full URL starting with https:// (or a site path starting with /)',
    })
    .optional(),
);

const DATE_RE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
const DATE_MSG = 'use a year like 2021 or a year-month like 2021-08';
const toDateText = (v: unknown) =>
  v instanceof Date ? v.toISOString().slice(0, 7) : typeof v === 'number' ? String(v) : blank(v);

const date = z.preprocess(toDateText, z.string().trim().regex(DATE_RE, DATE_MSG).optional());
const endDate = z.preprocess(
  toDateText,
  z
    .string()
    .trim()
    .refine((v) => DATE_RE.test(v) || /^present$/i.test(v), { error: `${DATE_MSG}, or "present"` })
    .transform((v) => (/^present$/i.test(v) ? 'present' : v))
    .optional(),
);

const details = z
  .preprocess(blank, z.union([z.string().trim().min(1), z.array(z.string().trim().min(1))]).optional())
  .transform((v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]));

const draft = z.boolean().default(false);

const list = <T extends z.ZodType>(item: T) => z.preprocess((v) => v ?? [], z.array(item));

const cvPosition = z
  .object({
    title: req('title'),
    org: req('org'),
    org_url: url,
    location: text,
    start: date,
    end: endDate,
    details,
    draft,
  })
  .strict();

const cvEducation = z
  .object({
    degree: req('degree'),
    field: text,
    institution: req('institution'),
    institution_url: url,
    location: text,
    year: date,
    start: date,
    end: endDate,
    thesis: text,
    advisor: text,
    details,
    draft,
  })
  .strict();

const cvAward = z
  .object({
    title: req('title'),
    org: text,
    year: date,
    url,
    details,
    draft,
  })
  .strict();

const cvGrant = z
  .object({
    title: req('title'),
    role: text,
    funder: req('funder'),
    amount: text,
    start: date,
    end: endDate,
    url,
    details,
    draft,
  })
  .strict();

const cvTalk = z
  .object({
    title: req('title'),
    venue: req('venue'),
    location: text,
    date,
    url,
    details,
    draft,
  })
  .strict();

const cvTeaching = z
  .object({
    course: req('course'),
    role: text,
    institution: text,
    term: text,
    details,
    draft,
  })
  .strict();

const cvMentee = z
  .object({
    name: req('name'),
    level: text,
    institution: text,
    start: date,
    end: endDate,
    dates: text,
    topic: text,
    now: text,
    draft,
  })
  .strict();

const committee = z
  .object({
    role: req('role'),
    org: req('org'),
    start: date,
    end: endDate,
    dates: text,
    details,
    draft,
  })
  .strict();
const editorial = z
  .object({
    role: req('role'),
    journal: req('journal'),
    start: date,
    end: endDate,
    details,
    draft,
  })
  .strict();
const session = z
  .object({
    role: req('role'),
    meeting: req('meeting'),
    location: text,
    year: date,
    draft,
  })
  .strict();
const outreach = z.object({ title: req('title'), org: text, year: date, url, details, draft }).strict();

const cvService = z
  .object({
    reviewer: list(z.string().trim().min(1)),
    reviewer_note: text,
    editorial: list(editorial),
    committees: list(committee),
    sessions: list(session),
    outreach: list(outreach),
  })
  .strict();

const interest = z.object({ area: req('area'), description: text }).strict();
const softwareItem = z.object({ name: req('name'), description: req('description'), url, draft }).strict();
const pressItem = z
  .object({
    outlet: req('outlet'),
    title: req('title'),
    url,
    date,
    draft,
  })
  .strict();
const referee = z
  .object({
    name: req('name'),
    title: text,
    department: text,
    org: text,
    email: z.preprocess(blank, z.email('email must look like name@example.org').optional()),
    relation: text,
    draft,
  })
  .strict();

const skillGroup = z.object({ group: req('group'), items: z.array(z.string().trim().min(1)).min(1) }).strict();
const language = z.object({ language: req('language'), level: text }).strict();
const membership = z.object({ org: req('org'), since: date, details, draft }).strict();

export const cvSchema = z
  .object({
    updated: z.preprocess(
      (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : blank(v)),
      z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'use YYYY-MM or YYYY-MM-DD').optional(),
    ),
    email: z.preprocess(blank, z.email('email must look like name@example.org').optional()),
    pdf: z
      .object({
        paper: z.enum(['us-letter', 'a4'], { error: 'paper must be "us-letter" or "a4"' }).default('us-letter'),
        publications: z.boolean().default(true),
      })
      .strict()
      .prefault({}),
    summary: text,
    interests: list(interest),
    positions: list(cvPosition),
    education: list(cvEducation),
    grants: list(cvGrant),
    awards: list(cvAward),
    talks: list(cvTalk),
    teaching: list(cvTeaching),
    mentoring: list(cvMentee),
    service: z.preprocess((v) => v ?? {}, cvService),
    skills: list(skillGroup),
    languages: list(language),
    memberships: list(membership),
    software: list(softwareItem),
    press: list(pressItem),
    references: list(referee),
    show_references: z.boolean().default(false),
  })
  .strict();

export type Cv = z.infer<typeof cvSchema>;
