import type { APIRoute } from 'astro';
import { bibliography, papers, warnings, doiCount, laboratory, earlier } from '../../data/publications';

export function getStaticPaths() {
  console.info(`Bibliography: ${laboratory.length} lab, ${earlier.length} pre-lab, ${doiCount} distinct DOIs`);
  for (const warning of warnings) console.warn('[bibliography]', warning);
  return [bibliography, ...papers].map(({ key, bibtex }) => ({
    params: { key },
    props: { bibtex },
  }));
}

export const GET: APIRoute<{ bibtex: string }> = ({ props }) =>
  new Response(props.bibtex, { headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' } });
