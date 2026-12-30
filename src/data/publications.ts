import source from './publications.bib?raw';
import { publicationMetadata } from './publicationMetadata';
import { parsePublications } from '../lib/publications';
import { attachIndex, type PublicationIndex } from '../lib/publicationIndex';
import index from './publicationIndex.json';
import { researchAreas } from './researchAreas';

const parsed = parsePublications(source, publicationMetadata);
export const { warnings, doiCount } = parsed;
export const authors: PublicationIndex['authors'] = index.authors;
export const papers = attachIndex(parsed.papers, index, researchAreas);
export const laboratory = papers.filter(paper => paper.category === 'cmslab');
export const earlier = papers.filter(paper => paper.category === 'pre-lab');
export const bibDirectory = import.meta.env.BASE_URL.replace(/\/$/, '') + '/bib/';
export const bibliography = { key: 'cmslab-publications', bibtex: source };
