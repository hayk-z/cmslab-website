import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { publicationMetadata } from '../src/data/publicationMetadata.ts';
import { parsePublications } from '../src/lib/publications.ts';

const source = readFileSync(new URL('../src/data/publications.bib', import.meta.url), 'utf8');
const { papers, doiCount } = parsePublications(source, publicationMetadata);
const lithium = papers.find(p => p.doi === '10.1021/acsaem.5c03545');

test('each parsed citation retains its exact source, title text and source order within the year', () => {
  assert.ok(papers.length > 0);
  assert.equal(doiCount, papers.filter(p => p.doi).length);
  for (const [i, paper] of papers.entries()) {
    assert.ok(source.includes(paper.bibtex));
    assert.equal(paper.titleParts.map(part => part.text).join(''), paper.title);
    if (!i) continue;
    const previous = papers[i - 1];
    assert.ok(previous.year >= paper.year);
    if (previous.year === paper.year) {
      assert.ok(source.indexOf(previous.bibtex) < source.indexOf(paper.bibtex));
    }
  }
});

test('lab classification, chapter venue and the pre-lab citation without a DOI', () => {
  assert.equal(lithium.category, 'cmslab');
  assert.deepEqual(lithium.titleParts.filter(t => t.script === 'sub').map(t => t.text), ['6', '5']);
  const chapter = papers.find(p => p.key === '10-1007-978-981-95-9721-5-5');
  assert.equal(chapter.type, 'incollection');
  assert.equal(chapter.venue, 'Advances in Quantum Science II');
  const earlier = papers.find(p => p.key === 'zakaryan-2016-sno2');
  assert.equal(earlier.category, 'pre-lab');
  assert.equal(earlier.doi, undefined);
  assert.ok(parsePublications(earlier.bibtex).warnings.some(w => w.includes('no DOI')));
});

test('duplicates and ambiguous classifications cannot silently change the index', () => {
  const { bibtex, key, doi } = lithium;
  assert.throws(() => parsePublications(source + bibtex), /Duplicate citation key/);
  const duplicate = bibtex.replace(key, 'other-key').replace(doi, doi.toUpperCase());
  assert.throws(() => parsePublications(source + duplicate), /Duplicate DOI/);
  assert.throws(() => parsePublications(bibtex.replace('cmslab', 'cmslab, pre-lab')), /keywords/);
});

test('formatting is opt-in and cannot change the title or introduce a script URL', () => {
  const { key, bibtex } = lithium;
  assert.deepEqual(parsePublications(bibtex).papers[0].titleParts, [{ text: lithium.title }]);
  assert.throws(() => parsePublications(bibtex, { [key]: { formulas: ['Li_{3}'] } }), /Unmatched formula/);
  assert.throws(() => parsePublications(bibtex, { [key]: { pdfUrl: 'javascript:void(0)' } }), /HTTPS/);
});

test('retraction preserves the original article and exports a distinct notice DOI', () => {
  const paper = papers.find(p => p.doi === '10.1016/j.inoche.2025.113971');
  assert.deepEqual(paper.retraction, { status: 'retracted', noticeDoi: '10.1016/j.inoche.2026.117224' });
  assert.ok(paper.bibtex.includes('note = {Retracted.'));
  assert.deepEqual(parsePublications(paper.bibtex).papers[0].retraction, paper.retraction);
  assert.throws(() => parsePublications(paper.bibtex.replace(/^  retractiondoi = .*$/m, '')), /requires/);
  assert.equal(lithium.retraction, undefined);
});
