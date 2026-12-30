import { getCollection } from 'astro:content';
import { getPeople } from './people';

export async function getProjects() {
  const [entries, people] = await Promise.all([getCollection('projects'), getPeople()]);
  const members = new Map(people.map(person => [person.slug, person]));
  const slugs = new Set<string>();
  return entries.map(({ id, data }) => {
    if (slugs.has(data.slug)) throw new Error(`src/content/projects/${id}: duplicate slug "${data.slug}"`);
    slugs.add(data.slug);
    const ids = new Set([data.leadId, ...data.memberIds].filter((slug): slug is string => !!slug));
    const researchers = Array.from(ids, slug => {
      const person = members.get(slug);
      if (!person) throw new Error(`src/content/projects/${id}: unknown researcher "${slug}"`);
      return person;
    });
    return { ...data, researchers };
  }).filter(project => project.visible)
    .sort((a, b) => (b.sortYear ?? 0) - (a.sortYear ?? 0) || a.slug.localeCompare(b.slug));
}
