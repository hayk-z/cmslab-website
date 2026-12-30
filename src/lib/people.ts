import { getCollection, type CollectionEntry } from 'astro:content';
import { labMembers, type LabMember } from '../data/labMembers';

export type Person = CollectionEntry<'people'>['data'];

export async function getPeople() {
  const entries = await getCollection('people');
  for (const field of ['slug', 'authorId'] as const) {
    const seen = new Map<string, string>();
    for (const { id, data } of entries) {
      const value = data[field];
      if (!value) continue;
      if (seen.has(value)) throw new Error(`src/content/people/${id}: ${field} "${value}" also appears in ${seen.get(value)}`);
      seen.set(value, id);
    }
  }
  return entries.map(e => e.data).sort((a,b) => a.order - b.order || a.slug.localeCompare(b.slug));
}

export async function getMemberRoster(): Promise<LabMember[]> {
  const people = await getPeople();
  const roster = labMembers.filter(m => !people.some(p => p.authorId === m.authorId));
  for (const person of people) {
    if (!person.authorId) continue;
    roster.push({
      authorId: person.authorId as LabMember['authorId'], // Checked against the canonical index by the collection schema.
      nameEn: person.name.en, nameHy: person.name.hy,
      surname: person.name.en.replace(/\s*\(.*?\)/g, '').trim().split(/\s+/).at(-1)!,
      active: person.active, showInPublicationFilter: person.showInPublicationFilter,
    });
  }
  return roster;
}
