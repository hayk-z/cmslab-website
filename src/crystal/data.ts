export const colors = { Li: '#65B956', O: '#E53935', I: '#923C9E', P: '#9957AB' };
type Element = keyof typeof colors;
type XYZ = [number, number, number];
export type Mode = 'polyhedra' | 'sticks' | 'space';

export interface Structure {
  configuration: string;
  cell: { vectors: XYZ[] };
  species: Element[];
  fractional: XYZ[];
  cartesian: XYZ[];
  tetrahedra: { p: number; oxygen: { index: number; shift: XYZ }[] }[];
  vdwRadii: Record<Element, number>;
}
