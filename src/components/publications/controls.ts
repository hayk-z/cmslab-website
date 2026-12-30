const catalog = document.querySelector<HTMLElement>('#bibliography')!;
const form = catalog.querySelector<HTMLFormElement>('#publication-filters')!;
const earlier = catalog.querySelector<HTMLDetailsElement>('#earlier')!;
const matches = catalog.querySelector<HTMLElement>('#matches')!;
const empty = catalog.querySelector<HTMLElement>('#empty')!;
const feedback = catalog.querySelector<HTMLElement>('#copy-status')!;
const lists = catalog.querySelectorAll<HTMLElement>('.year-list');

// NFKC also lets plain digits match Unicode subscripts in the source.
function normalize(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

const nameKey = (name: string) => normalize(name).replace(/[.,\s]/g, '').replaceAll('’', "'");
// Search remains independent of the member-only selector.
const searchNames: Record<string, string[]> = JSON.parse(form.dataset.searchNames!);
const names = new Map(Object.entries(searchNames).map(([id, [label, ...aliases]]) => {
  const short = label.replace(/\b[A-Z]\.\s+/g, '');
  return [id, nameKey([label, short, ...aliases].join('|'))];
}));
const index = Array.from(catalog.querySelectorAll<HTMLElement>('.publication'), row => {
  const authors = row.dataset.authors!.split(' ');
  const text = Array.from(row.querySelectorAll('h3, .authors, cite, .doi'), el => el.textContent).join(' ');
  return {
    row, authors, text: normalize(text), names: authors.map(id => names.get(id)).join('|'),
    year: row.closest<HTMLElement>('[data-year]')!.dataset.year,
    areas: row.dataset.areas?.split(' '),
  };
});

const params = { query: 'q', year: 'year', author: 'author', area: 'area', sort: 'sort' };
function syncUrl(values: FormData, changed: boolean) {
  const url = new URL(location.href);
  if (changed) url.hash = '';
  url.searchParams.delete('query');
  for (const [field, key] of Object.entries(params)) {
    const value = String(values.get(field) || '');
    if (!value || (field === 'sort' && value === 'newest')) url.searchParams.delete(key);
    else url.searchParams.set(key, value);
  }
  if (url.href !== location.href) history.replaceState(history.state, '', url);
  for (const link of document.querySelectorAll<HTMLAnchorElement>('.languages a')) {
    link.search = url.search;
    link.hash = url.hash;
  }
}

let previousSort = 'newest';
function filter(changed = true) {
  const values = new FormData(form);
  const query = normalize(String(values.get('query') || ''));
  const authorQuery = nameKey(query);
  const year = String(values.get('year') || '');
  const author = String(values.get('author') || '');
  const area = String(values.get('area') || '');
  const sort = String(values.get('sort'));
  const filtering = Boolean(query || year || author || area);

  let count = 0;
  let earlierCount = 0;
  for (const paper of index) {
    paper.row.hidden = Boolean(
      (query && !paper.text.includes(query) && !(authorQuery && paper.names.includes(authorQuery))) ||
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
    for (const group of groups) {
      const size = group.querySelectorAll('.publication:not([hidden])').length;
      group.hidden = size === 0;
      const noun = size === 1 ? list.dataset.one : list.dataset.many;
      group.querySelector('.year-count')!.textContent = `(${size} ${noun})`;
    }
    if (sort !== previousSort) list.append(...groups.reverse());
  }
  previousSort = sort;

  earlier.hidden = earlierCount === 0;
  earlier.open = filtering && !earlier.hidden;
  earlier.querySelector('strong')!.textContent = String(earlierCount);
  matches.hidden = !filtering;
  matches.querySelector('strong')!.textContent = String(count);
  empty.hidden = count !== 0;
  syncUrl(values, changed);
}

function restore() {
  const search = new URLSearchParams(location.search);
  // Keep old links to collaborators useful without adding them to the roster.
  const id = search.get('author');
  const selector = form.querySelector<HTMLSelectElement>('[name=author]')!;
  if (id && Object.hasOwn(searchNames, id) && !Array.from(selector.options).some(o => o.value === id)) {
    if (!search.has('q') && !search.has('query')) search.set('q', searchNames[id][0]);
  }
  for (const [field, key] of Object.entries(params)) {
    const control = form.elements.namedItem(field) as HTMLInputElement | HTMLSelectElement;
    control.value = search.get(key) ?? search.get(field) ?? '';
    if (control instanceof HTMLSelectElement && control.selectedIndex < 0) control.selectedIndex = 0;
  }
  filter(false);
}

form.hidden = false;
form.addEventListener('input', () => filter());
form.addEventListener('submit', event => event.preventDefault());
// The reset event fires before the browser restores the default field values.
form.addEventListener('reset', () => requestAnimationFrame(() => filter()));
window.addEventListener('popstate', restore);
restore();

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
