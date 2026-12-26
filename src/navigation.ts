export const segments = {
  home: '',
  research: 'research',
  people: 'people',
  publications: 'publications',
  projects: 'projects',
  facilities: 'facilities',
  news: 'news',
  joinUs: 'join-us',
  contact: 'contact',
} as const;

export type PageId = keyof typeof segments;
export const navigation = Object.keys(segments) as PageId[];
