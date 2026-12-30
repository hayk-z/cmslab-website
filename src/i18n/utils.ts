import { getRelativeLocaleUrl } from 'astro:i18n';
import { segments, type PageId } from '../navigation';
import { en, type Translations } from './en';
import { hy } from './hy';
import { locales, type Locale } from './locales';

export const translations = { en, hy } satisfies Record<Locale, Translations>;

export interface LocalizedPage {
  lang: Locale;
  page: PageId;
  slug?: string;
}

export function languagePaths() {
  return locales.map((lang) => ({ params: { lang } }));
}

export function pageUrl(lang: Locale, page: PageId, slug?: string) {
  return getRelativeLocaleUrl(lang, slug ? `${segments[page]}/${slug}` : segments[page]);
}
