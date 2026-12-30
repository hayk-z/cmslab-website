const catalog = document.querySelector<HTMLElement>('#bibliography')!;
const form = catalog.querySelector<HTMLFormElement>('#publication-filters')!;
const earlier = catalog.querySelector<HTMLDetailsElement>('#earlier')!;
const matches = catalog.querySelector<HTMLElement>('#matches')!;
const empty = catalog.querySelector<HTMLElement>('#empty')!;
const feedback = catalog.querySelector<HTMLElement>('#copy-status')!;
const lists = catalog.querySelectorAll<HTMLElement>('.year-list');

// Search just the displayed citation, excluding controls and raw BibTeX.
// NFKC also lets plain digits match Unicode subscripts in the source.
function normalize(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

const index = Array.from(catalog.querySelectorAll<HTMLElement>('.publication'), row => {
  const authors = Array.from(row.querySelectorAll('.authors span'), el => el.textContent);
  const text = Array.from(row.querySelectorAll('h3, .authors, cite, .doi'), el => el.textContent).join(' ');
  return {
    row, authors, text: normalize(text),
    year: row.closest<HTMLElement>('[data-year]')!.dataset.year,
    areas: row.dataset.areas?.split(' '),
  };
});

let previousSort = 'newest';
function filter() {
  const values = new FormData(form);
  const query = normalize(String(values.get('query') || ''));
  const year = String(values.get('year') || '');
  const author = String(values.get('author') || '');
  const area = String(values.get('area') || '');
  const sort = String(values.get('sort'));
  const filtering = Boolean(query || year || author || area);

  let count = 0;
  let earlierCount = 0;
  for (const paper of index) {
    paper.row.hidden = Boolean(
      (query && !paper.text.includes(query)) ||
      (year && year !== paper.year) ||
      (author && !paper.authors.includes(author)) ||
      (area && !paper.areas?.includes(area))
    );
    if (!paper.row.hidden) {
      count++;
      if (earlier.contains(paper.row)) earlierCount++;
    }
  }

  for (const list of lists) {
    const groups = Array.from(list.querySelectorAll<HTMLElement>('[data-year]'));
    for (const group of groups) group.hidden = !group.querySelector('.publication:not([hidden])');
    if (sort !== previousSort) list.append(...groups.reverse());
  }
  previousSort = sort;

  earlier.hidden = earlierCount === 0;
  earlier.open = filtering && !earlier.hidden;
  earlier.querySelector('strong')!.textContent = String(earlierCount);
  matches.hidden = !filtering;
  matches.querySelector('strong')!.textContent = String(count);
  empty.hidden = count !== 0;
}

form.hidden = false;
form.addEventListener('input', filter);
form.addEventListener('submit', event => event.preventDefault());
// The reset event fires before the browser restores the default field values.
form.addEventListener('reset', () => requestAnimationFrame(filter));
filter();

let clearFeedback: number;
for (const button of catalog.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const details = button.closest('article')!.querySelector('details')!;
    const pre = details.querySelector('pre')!;
    window.clearTimeout(clearFeedback);
    feedback.textContent = '';
    try {
      await navigator.clipboard.writeText(pre.textContent);
      feedback.textContent = feedback.dataset.success!;
    } catch {
      details.open = true;
      pre.focus();
      window.getSelection()?.selectAllChildren(pre);
      feedback.textContent = feedback.dataset.manual!;
    }
    clearFeedback = window.setTimeout(() => { feedback.textContent = ''; }, 3500);
  });
}
