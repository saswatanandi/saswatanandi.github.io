import raw from '../data/publications.bib?raw';
import { TOPICS } from '../schemas/content';
import { PUB_GROUPS, readPublications, type Publication, type PubGroupId, type PubType } from './pubcore';

export * from './pubcore';

let cache: Publication[] | undefined;

export function getPublications(): Publication[] {
  cache ??= readPublications(raw, { topics: TOPICS });
  return cache;
}

export function getSelectedPublications(): Publication[] {
  return getPublications().filter((p) => p.selected);
}

export function groupOf(p: Publication): PubGroupId {
  return PUB_GROUPS.find((g) => (g.types as readonly PubType[]).includes(p.pubtype))!.id;
}
