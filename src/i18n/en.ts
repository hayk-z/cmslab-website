import type { PageId } from '../navigation';

export const en = {
  labName: 'Computational Materials Science Laboratory',
  languageName: 'English',
  languageCode: 'EN',
  languageSwitcher: 'Language',
  mainNavigation: 'Main navigation',
  menu: 'Menu',
  skipToContent: 'Skip to content',
  backToTop: 'Back to top',
  navigation: {
    home: 'Home',
    research: 'Research Areas',
    people: 'People',
    publications: 'Publications',
    projects: 'Projects',
    facilities: 'Facilities',
    news: 'News',
    joinUs: 'Join Us',
    contact: 'Contact',
  } satisfies Record<PageId, string>,
  placeholders: {
    home: 'We’re preparing an introduction to the laboratory and its work.',
    research: 'An overview of our research areas will appear here.',
    people: 'We’re preparing profiles of our team members.',
    publications: 'The laboratory’s publication list will appear here.',
    projects: 'We’re preparing an overview of our projects.',
    facilities: 'Information about our facilities and resources will appear here.',
    news: 'Laboratory news and announcements will appear here.',
    joinUs: 'Information about joining the laboratory will appear here.',
    contact: 'The laboratory’s contact information will appear here.',
  } satisfies Record<PageId, string>,
};

export type Translations = typeof en;
