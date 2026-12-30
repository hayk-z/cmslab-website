import { readFileSync } from 'node:fs';
import { initSync, parse, type Name } from '@retorquere/bibtex-parser';
import type { PublicationMetadata } from '../data/publicationMetadata';

const wasm = import.meta.resolve('@retorquere/bibtex-parser/bibtex_parser_bg.wasm');
initSync({ module: readFileSync(new URL(wasm)) });

export interface Publication {
  key: string;
  type: 'article' | 'incollection';
  title: string;
  titleParts: TitlePart[];
  authors: string[];
  venue: string;
  year: number;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  retraction?: { status: 'retracted'; noticeDoi: string };
  pdfUrl?: string;
  category: 'cmslab' | 'pre-lab';
  bibtex: string;
}

interface TitlePart {
  text: string;
  script?: 'sub' | 'sup';
}

// Only add typography to exact matches. The title's text content must stay unchanged.
function titleParts(title: string, formulas: string[] = []): TitlePart[] {
  const parts: TitlePart[] = [];
  let start = 0;
  for (const formula of formulas) {
    const tokens = formula.split(/([_^]\{[^{}]+\})/).map((token, i): TitlePart =>
      i % 2 ? { text: token.slice(2, -1), script: token[0] === '_' ? 'sub' : 'sup' } : { text: token });
    const literal = tokens.map(t => t.text).join('');
    const index = title.indexOf(literal, start);
    if (index < 0) throw new Error(`Unmatched formula ${formula} in "${title}"`);
    parts.push({ text: title.slice(start, index) }, ...tokens);
    start = index + literal.length;
  }
  parts.push({ text: title.slice(start) });
  return parts.filter(part => part.text);
}

function authorName(person: Name) {
  const family = [person.prefix, person.lastName].filter(Boolean).join(' ');
  return person.name || [family, person.suffix, person.firstName].filter(Boolean).join(', ');
}

export function parsePublications(source: string, metadata: Record<string, PublicationMetadata> = {}) {
  const { entries, errors } = parse(source, { english: [], caseProtection: 'off' });
  if (errors.length) throw new Error(errors.map(e => e.error).join('\n'));
  const keys = new Set<string>();
  const dois = new Map<string, string>();
  const warnings: string[] = [];

  const papers = entries.map(({ type, key, fields, input }): Publication => {
    if (!/^[\w.-]+$/.test(key) || key === 'cmslab-publications') throw new Error(`Invalid citation key for download: ${key}`);
    if (keys.has(key)) throw new Error(`Duplicate citation key: ${key}`);
    keys.add(key);
    if (type !== 'article' && type !== 'incollection') throw new Error(`${key}: unsupported type ${type}`);
    const categories = fields.keywords?.filter(k => k === 'cmslab' || k === 'pre-lab');
    if (categories?.length !== 1) throw new Error(`${key}: expected cmslab or pre-lab in keywords`);
    const venue = type === 'article' ? fields.journal : fields.booktitle;
    if (!fields.title || !fields.author?.length || !venue || !/^\d{4}$/.test(fields.year)) {
      throw new Error(`${key}: check title, authors, venue and year`);
    }
    const doi = fields.doi;
    if (doi) {
      const id = doi.toLowerCase();
      if (dois.has(id)) throw new Error(`Duplicate DOI ${doi}: ${dois.get(id)}, ${key}`);
      dois.set(id, key);
      if (!/^10\.\d{4,9}\/\S+$/.test(doi)) warnings.push(`${key}: check DOI format`);
    } else warnings.push(`${key}: no DOI`);

    let retraction: Publication['retraction'];
    if (fields.pubstate === 'retracted' || fields.retractiondoi) {
      if (fields.pubstate !== 'retracted' || !/^10\.\d{4,9}\/[^\s?#]+$/.test(fields.retractiondoi ?? '')) {
        throw new Error(`${key}: a retraction requires pubstate=retracted and a notice DOI`);
      }
      retraction = { status: 'retracted', noticeDoi: fields.retractiondoi };
    }
    const pages = fields.pages || fields.eid || fields.articleno;
    if (!pages) warnings.push(`${key}: no pages or article number`);
    if (type === 'article' && !fields.volume) warnings.push(`${key}: no volume`);
    for (const author of fields.author) {
      if (!author.name && !author.firstName) warnings.push(`${key}: check author "${authorName(author)}"`);
    }
    const extra = Object.hasOwn(metadata, key) ? metadata[key] : {};
    if (extra.pdfUrl && (!URL.canParse(extra.pdfUrl) || !extra.pdfUrl.startsWith('https://'))) {
      throw new Error(`${key}: use an HTTPS PDF URL`);
    }

    return {
      key, type, title: fields.title, titleParts: titleParts(fields.title, extra.formulas),
      authors: fields.author.map(authorName), venue, year: Number(fields.year),
      volume: fields.volume, issue: fields.number || fields.issue, pages, doi, retraction,
      category: categories[0], pdfUrl: extra.pdfUrl, bibtex: input,
    };
  });

  for (const key of Object.keys(metadata)) {
    if (!keys.has(key)) warnings.push(`${key}: metadata has no corresponding citation`);
  }
  // Stable sort keeps the original ordering of papers published in the same year.
  papers.sort((a, b) => b.year - a.year);
  return { papers, warnings, doiCount: dois.size };
}
