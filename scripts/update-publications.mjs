import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { parsePublications } from '../src/lib/publications.ts';
import { researchAreas } from '../src/data/researchAreas.ts';
import { aliasKey, attachIndex } from '../src/lib/publicationIndex.ts';
import { publicationReport } from './publication-report.mjs';

function suggestedId(name, authors) {
  const base = name.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu, '')
    .replace(/[^\p{Letter}\d]+/gu, '-').replace(/^-|-$/g, '') || 'author';
  let id = base;
  for (let i = 2; Object.hasOwn(authors, id); i++) id = base + '-' + i;
  return id;
}

function matchAuthor(authors, raw, messages) {
  const name = aliasKey(raw);
  const [surname, initials] = name.split(',');
  const matches = Object.keys(authors).filter(id => {
    const author = authors[id];
    const spelledOut = initials && aliasKey(author.label) === initials + surname;
    return spelledOut || (!author.scoped && author.aliases.some(alias => aliasKey(alias) === name));
  });
  if (matches.length === 1 && initials) {
    const author = authors[matches[0]];
    if (!author.aliases.includes(raw)) author.aliases.push(raw);
    return matches[0];
  }

  const candidates = Object.keys(authors).filter(id => authors[id].aliases.some(alias => {
    const [family, given] = aliasKey(alias).split(',');
    return family === surname && (!initials || !given || initials[0] === given[0]);
  }));
  const id = suggestedId(raw, authors);
  const note = candidates.length
    ? 'Check possible matches with ' + candidates.join(', ') + '. No automatic merge.'
    : 'New name. Verify spelling and identity.';
  authors[id] = { label: raw, aliases: [raw], review: true, note };
  messages.push(`New author ${id}. ${note}`);
  return id;
}

export function updateIndex(source, current) {
  const { papers } = parsePublications(source);
  const index = structuredClone(current);
  const messages = [];
  const keys = new Set(papers.map(p => p.key));
  for (const key of Object.keys(index.publications)) {
    if (!keys.has(key)) messages.push(`Unmatched publication retained: ${key}`);
  }

  for (const paper of papers) {
    if (Object.hasOwn(index.publications, paper.key)) continue;
    const reused = paper.doi && Object.keys(index.publications).find(key =>
      index.publications[key].doi?.toLowerCase() === paper.doi.toLowerCase());
    if (reused) throw new Error(`${paper.key}: DOI already indexed under ${reused}. Review this possible key change.`);
    messages.push(`New publication: ${paper.key}`);
    const authorIds = paper.authors.map(raw => matchAuthor(index.authors, raw, messages));
    Object.defineProperty(index.publications, paper.key, {
      value: { doi: paper.doi ?? null, authorIds, researchAreas: [], reviewAreas: true },
      enumerable: true, writable: true, configurable: true,
    });
  }

  // Never replace an existing byline, DOI or classification to make validation pass.
  const indexed = attachIndex(papers, index, researchAreas);
  // Retain newly observed punctuation variants even on an existing byline.
  for (const paper of indexed) {
    paper.authorIds.forEach((id, i) => {
      const aliases = index.authors[id].aliases;
      if (!aliases.includes(paper.authors[i])) aliases.push(paper.authors[i]);
    });
  }
  const used = new Set(indexed.flatMap(p => p.authorIds));
  for (const id of Object.keys(index.authors)) {
    if (!used.has(id)) messages.push(`Unmatched author retained: ${id}`);
  }
  return { index, indexed, messages };
}

function save(path, text) {
  if (existsSync(path) && readFileSync(path, 'utf8') === text) return;
  const temp = path + '.' + process.pid + '.tmp';
  writeFileSync(temp, text, { flag: 'wx' });
  renameSync(temp, path);
}

function main() {
  const path = 'src/data/publicationIndex.json';
  const current = JSON.parse(readFileSync(path, 'utf8'));
  const { index, indexed, messages } = updateIndex(readFileSync('src/data/publications.bib', 'utf8'), current);
  const report = publicationReport(index, indexed, messages);
  mkdirSync('reports', { recursive: true });
  save(path, JSON.stringify(index, null, 2) + '\n');
  save('reports/publication-index.md', report);
  for (const message of messages) console.log(message);
  for (const p of indexed) {
    if (index.publications[p.key].reviewAreas) console.log('Review areas:', p.key);
    if (!p.doi) console.log('Missing DOI:', p.key);
  }
  console.log(`${indexed.length} publications, ${new Set(indexed.flatMap(p => p.authorIds)).size} authors. See reports/publication-index.md`);
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
