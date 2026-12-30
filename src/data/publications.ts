import source from './publications.bib?raw';
import { publicationMetadata } from './publicationMetadata';
import { parsePublications } from '../lib/publications';

export const { papers, warnings, doiCount } = parsePublications(source, publicationMetadata);
export const laboratory = papers.filter(paper => paper.category === 'cmslab');
export const earlier = papers.filter(paper => paper.category === 'pre-lab');
export const bibDirectory = import.meta.env.BASE_URL.replace(/\/$/, '') + '/bib/';
export const bibliography = { key: 'cmslab-publications', bibtex: source };
