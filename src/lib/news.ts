import { getCollection } from 'astro:content';
import type { Locale } from '../i18n/locales';

export async function getPublishedNews(lang: Locale) {
  const entries = await getCollection('news');
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  for (const entry of entries) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\/(en|hy)$/.test(entry.id))
      throw new Error(`News: expected <slug>/en.md or <slug>/hy.md, found ${entry.id}.md`);
    if (entry.id.endsWith('/hy') && entry.data.publication)
      throw new Error(`News: store shared publication settings in ${entry.id.replace(/hy$/, 'en')}.md`);
  }
  return entries.flatMap(english => {
    const publication = english.data.publication;
    if (!publication || publication.draft) return [];
    const slug = english.id.split('/')[0];
    const armenian = byId.get(slug + '/hy');
    if (!armenian) throw new Error(`News: missing ${slug}/hy.md for published article`);
    const entry = lang === 'en' ? english : armenian;
    if (!english.body?.trim() || !armenian.body?.trim()) throw new Error(`News: missing article text in ${slug}`);
    return [{ slug, entry, ...publication }];
  }).sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export type NewsArticle = Awaited<ReturnType<typeof getPublishedNews>>[number];
export function formatNewsDate(date: string, lang: Locale) {
  return new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
}
