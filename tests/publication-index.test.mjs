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
  ]) {
    const lookup = alias => indexed.find(p => p.authors.includes(alias));
    const identity = alias => lookup(alias).authorIds[lookup(alias).authors.indexOf(alias)];
    assert.notEqual(identity(left), identity(right));
  }
  assert.ok(current.authors['harutyunyan-v-m'].aliases.includes('Harutyunyan, V. M.'));
  assert.ok(current.authors['harutyunyan-vardan'].aliases.includes('Harutyunyan, V.'));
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

test('index preserves source order and year totals in both publication groups', () => {
  for (const category of ['cmslab', 'pre-lab']) {
    const records = indexed.filter(p => p.category === category);
    const years = Map.groupBy(records, p => p.year);
    assert.deepEqual([...years.keys()], [...years.keys()].sort((a, b) => b - a));
    for (const group of years.values()) {
      const positions = group.map(p => source.indexOf(p.bibtex));
      assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
    }
  }
});

test('a roster fixture restricts filters without restricting historical counts', async () => {
  const { publicationMembers } = await import('../src/data/labMembers.ts');
  const fixture = [
    { authorId: 'b', surname: 'B', active: true, showInPublicationFilter: true },
    { authorId: 'a', surname: 'A', active: true, showInPublicationFilter: true },
    { authorId: 'c', surname: 'C', active: false, showInPublicationFilter: true },
    { authorId: 'd', surname: 'D', active: true, showInPublicationFilter: false },
  ];
  const papers = [
    { category: 'cmslab', authorIds: ['a', 'b', 'c', 'd', 'external'] },
    { category: 'pre-lab', authorIds: ['a'] },
  ];
  assert.deepEqual(publicationMembers(papers, fixture).map(m => [m.authorId, m.count]), [['a', 2], ['b', 1]]);
  assert.throws(() => publicationMembers(papers, [...fixture, fixture[0]]), /Duplicate/);
});

test('UV sensor citation preserves the publisher order and Hayk Zakaryan association', () => {
  const paper = indexed.find(p => p.doi === '10.3103/S1068337220030032');
  assert.deepEqual(paper.authors, ['Aleksanyan, M. S.', 'Sayunts, A. G.', 'Zakaryan, H. A.',
    'Aroutiounian, V. M.', 'Arakelyan, V. M.', 'Shahnazaryan, G. E.']);
  assert.deepEqual(paper.authorIds, ['aleksanyan-mikayel-s', 'sayunts-artak-g', 'zakaryan-hayk-a',
    'aroutiounian-v-m', 'arakelyan-v-m', 'shahnazaryan-g-e']);
  assert.ok(paper.bibtex.includes(paper.authors.join(' and ')));
  assert.ok(indexed.find(p => p.doi === '10.3103/S1068337220020048').authors.includes('Zakaryan, A. A.'));
});
