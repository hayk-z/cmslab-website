import type { ResearchAreaId } from './researchAreas';

export interface PublicationMetadata {
  areas?: ResearchAreaId[];
  pdfUrl?: string;
  // Exact title fragments in reading order, with explicit subscript and superscript groups.
  formulas?: string[];
}

export const publicationMetadata: Record<string, PublicationMetadata> = {
  '10-1021-acsaem-5c03545': { areas: ['RA01'], formulas: ['Li_{6}PO_{5}I'] },
  '10-1134-S1068337226700787': { formulas: ['LaBr_{3}'] },
  '10-1016-j-commatsci-2026-115078': { formulas: ['Sr_{3}Ti_{3}O_{6}(BO_{3})_{2}'] },
  '10-1021-acs-jpcc-5c08669': {
    formulas: ['Mo_{a}Ti_{b}C_{a+b–1}', 'Mo_{a}V_{b}C_{a+b–1}', 'Ti_{a}V_{b}C_{a+b–1}'],
  },
  '10-1016-j-cocom-2026-e01499': { formulas: ['GaSe_{x}Te_{1−x}'] },
  '10-1134-S1062873826701443': { formulas: ['MeH_{2}'] },
  '10-1021-acs-inorgchem-6c03088': { formulas: ['Mn^{5+}', 'LaSr_{2}AlO_{5}'] },
  '10-1021-acs-jpcc-5c08761': { formulas: ['C_{2}N'] },
  '10-1016-j-jpowsour-2026-240277': { formulas: ['SHfSiN_{2}'] },
  '10-1038-s41598-026-42182-y': { formulas: ['GaSe_{0.8}Te_{0.2}'] },
  '10-1016-j-comptc-2026-115657': { formulas: ['DyF_{3}'] },
  '10-1007-s13738-025-03310-z': { formulas: ['TiO_{2}'] },
  '10-1016-j-progsolidstchem-2025-100551': { formulas: ['NaAl_{11}O_{17}:Fe^{3+}'] },
  '10-1016-j-jechem-2025-08-047': { formulas: ['Li_{3}MX_{6}'] },
  '10-1016-j-ceramint-2025-05-039': { formulas: ['Mn^{6+}', 'BaCrO_{4}'] },
  '10-1016-j-inoche-2025-113971': { formulas: ['C_{3}N_{4}', 'Cr^{6+}'] },
  '10-26907-mrsej-25203': { formulas: ['BaTiO_{3}'] },
  '10-1039-D5SE00333D': { formulas: ['N_{8}'] },
  '10-1140-epjp-s13360-025-06884-y': { formulas: ['Pd_{0.95}Co_{0.05}', 'Pd_{0.95}Fe_{0.05}'] },
  '10-3390-nano12050774': { formulas: ['V_{3}S_{4}'] },
  '10-1016-j-apsusc-2022-152971': { formulas: ['Mo_{3}S_{4}', 'MoS_{2}'] },
  '10-3103-S1068337220030020': { formulas: ['H_{2}O_{2}', 'SnO_{2}'] },
  '10-3103-S1068337220020048': { formulas: ['SnO_{2}'] },
  '10-1038-s41598-017-10331-z': { formulas: ['RuO_{2}'] },
  'zakaryan-2016-sno2': { formulas: ['H_{2}O', 'SnO_{2}', 'O_{2}'] },
};
