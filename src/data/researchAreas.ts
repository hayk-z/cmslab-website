// Stable IDs can be referenced by people, projects and publications even if a URL changes.
const areas = [
  {
    id: 'RA01', slug: 'energy-storage', translationKey: 'energyStorage',
    illustration: 'EnergyStorage', accent: '#159565', order: 1,
  },
  {
    id: 'RA02', slug: 'two-dimensional-materials', translationKey: 'twoDimensional',
    illustration: 'TwoDimensional', accent: '#3273d5', order: 2,
  },
  {
    id: 'RA03', slug: 'optoelectronics-photonics', translationKey: 'optoelectronics',
    illustration: 'Optoelectronics', accent: '#8051d5', order: 3,
  },
  {
    id: 'RA04', slug: 'catalysis-energy', translationKey: 'catalysis',
    illustration: 'Catalysis', accent: '#db761d', order: 4,
  },
  {
    id: 'RA05', slug: 'magnetism', translationKey: 'magnetism',
    illustration: 'Magnetism', accent: '#d94752', order: 5,
  },
] as const;

export type ResearchArea = (typeof areas)[number];
export type ResearchAreaId = ResearchArea['id'];
export type ResearchCopy = Record<ResearchArea['translationKey'], {
  title: string;
  description: string;
  diagram: string;
}>;

export const researchAreas = [...areas].sort((a, b) => a.order - b.order);
