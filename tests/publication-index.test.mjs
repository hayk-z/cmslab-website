import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { updateIndex } from '../scripts/update-publications.mjs';
import { publicationReport, suggestAreas } from '../scripts/publication-report.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const source = read('src/data/publications.bib');
const current = JSON.parse(read('src/data/publicationIndex.json'));
const { indexed } = updateIndex(source, current);
const lithium = indexed.find(p => p.doi === '10.1021/acsaem.5c03545');

test('offline update preserves the curated index and reproduces the report', () => {
  const { index, messages } = updateIndex(source, current);
  assert.deepEqual(index, current);
  assert.equal(publicationReport(index, indexed, messages), read('reports/publication-index.md'));
  assert.ok(lithium.areas.includes('energy-storage'));
  assert.equal(lithium.authorIds.at(-1), 'zakaryan-hayk-a');
  for (const key of ['10-3390-nano12050774', '10-3103-S1068337222020037']) {
    assert.ok(index.publications[key].authorIds.includes('mamasakhlisov-yevgeni-s'));
  }
});

test('namesakes and publication-specific corrections stay distinct', () => {
  for (const [left, right] of [
    ['Oganov, A. R.', 'Oganov, R. A.'], ['Kvashnin, A. G.', 'Kvashnin, D. G.'],
    ['Varazdat, A.', 'Avetisyan, V.'], ['Khachatryan, L.', 'Khachatryan, H.'],
    ['Harutyunyan, V.', 'Harutyunyan, V. M.'],
  ]) {
    const lookup = alias => indexed.find(p => p.authors.includes(alias));
    const identity = alias => lookup(alias).authorIds[lookup(alias).authors.indexOf(alias)];
    assert.notEqual(identity(left), identity(right));
  }
  assert.equal(current.publications['10-1016-j-jocs-2024-102402'].authorIds.at(-1), 'yakobson-boris-i');
});

test('new entries use known aliases, preserve original spellings and flag uncertain matches', () => {
  const extra = lithium.bibtex.replace(lithium.key, 'fixture').replace(lithium.doi, '10.1234/fixture')
    .replace(lithium.authors.join(' and '), 'Zakaryan, H.A. and Harutyunyan, V. N. and Yakobson, I.');
  const next = source + '\n' + extra;
  const { index, messages } = updateIndex(next, current);
  const entry = index.publications.fixture;
  assert.equal(entry.authorIds[0], 'zakaryan-hayk-a');
  assert.ok(index.authors[entry.authorIds[0]].aliases.includes('Zakaryan, H.A.'));
  assert.ok(index.authors[entry.authorIds[1]].review);
  assert.match(messages.join(' '), /possible matches.*harutyunyan/);
  assert.notEqual(entry.authorIds[2], 'yakobson-boris-i');
  assert.ok(entry.reviewAreas);
  assert.deepEqual(entry.researchAreas, []);
  assert.ok(suggestAreas(lithium.title).includes('energy-storage'));
  assert.deepEqual(updateIndex(next, index).index, index);
  assert.deepEqual(index.publications[lithium.key], current.publications[lithium.key]);
  const removed = updateIndex(source, index);
  assert.deepEqual(removed.index, index);
  assert.ok(removed.messages.includes('Unmatched publication retained: fixture'));
});

test('unexpected changes never replace a reviewed record', () => {
  const wrong = structuredClone(current);
  const paper = wrong.publications[lithium.key];
  paper.authorIds.reverse();
  assert.throws(() => updateIndex(source, wrong), /order and aliases/);
  assert.throws(() => updateIndex(source.replace(lithium.doi, '10.1234/changed'), current), /DOI changed/);
  assert.throws(() => updateIndex(source.replace(lithium.key, 'renamed'), current), /already indexed/);
  assert.throws(() => updateIndex(source + lithium.bibtex.replace(lithium.key, 'extra'), current), /Duplicate DOI/);
});
