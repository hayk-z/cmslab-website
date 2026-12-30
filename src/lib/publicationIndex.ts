import type { Publication } from './publications';
import type { ResearchArea } from '../data/researchAreas';

export interface Author {
  label: string;
  aliases: string[];
  review: boolean;
  scoped?: boolean;
  orcid?: string;
  note?: string;
}

export interface PublicationIndex {
  authors: Record<string, Author>;
  publications: Record<string, {
    doi: string | null;
    authorIds: string[];
    researchAreas: string[];
    reviewAreas: boolean;
    note?: string;
  }>;
}

export interface IndexedPublication extends Publication {
  yearNumber: number;
  authorIds: string[];
  areas: ResearchArea['slug'][];
}

// Retain the surname boundary and every initial. In particular, never match
// a surname by itself to someone with initials.
export function aliasKey(name: string) {
  return name.normalize('NFC').toLowerCase().replace(/[.\s]/g, '').replaceAll('’', "'");
}

// Both the maintenance command and static pages validate the same relationships.
export function attachIndex(papers: Publication[], index: PublicationIndex, areas: ResearchArea[]): IndexedPublication[] {
  const validAreas = new Map(areas.map(area => [String(area.slug), area.slug]));
  // Count the entire bibliography before any category, area or author selection.
  const remaining = new Map<number, number>();
  for (const { year } of papers) remaining.set(year, (remaining.get(year) ?? 0) + 1);
  return papers.map(paper => {
    const key = paper.key;
    const entry = index.publications[key];
    if (!Object.hasOwn(index.publications, key)) {
      throw new Error(`${key}: missing index entry. Run npm run publications:update`);
    }
    if (entry.doi !== (paper.doi ?? null)) throw new Error(`${key}: DOI changed. Review the index.`);
    if (typeof entry.reviewAreas !== 'boolean' || !Array.isArray(entry.researchAreas) ||
        (!entry.researchAreas.length && !entry.reviewAreas) ||
        new Set(entry.researchAreas).size !== entry.researchAreas.length) {
      throw new Error(`${key}: check the area list and review flag`);
    }
    if (!Array.isArray(entry.authorIds) || entry.authorIds.length !== paper.authors.length ||
        new Set(entry.authorIds).size !== entry.authorIds.length) {
      throw new Error(`${key}: check author count and duplicate author IDs`);
    }
    entry.authorIds.forEach((id, i) => {
      const author = index.authors[id];
      const raw = paper.authors[i];
      if (!author?.label || typeof author.review !== 'boolean' ||
          !author.aliases.some(a => aliasKey(a) === aliasKey(raw))) {
        throw new Error(`${key}: author ${i + 1} "${raw}" does not match ${id}. Review the order and aliases.`);
      }
    });
    const slugs = entry.researchAreas.map(slug => {
      const area = validAreas.get(slug);
      if (!area) throw new Error(`${key}: unknown research area "${slug}"`);
      return area;
    });
    const yearNumber = remaining.get(paper.year)!;
    remaining.set(paper.year, yearNumber - 1);
    return { ...paper, yearNumber, authorIds: entry.authorIds, areas: slugs };
  });
}
