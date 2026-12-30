import type index from './publicationIndex.json';
import type { IndexedPublication } from '../lib/publicationIndex';

export interface LabMember {
  authorId: keyof typeof index.authors;
  nameEn: string;
  nameHy?: string;
  surname: string;
  position?: string;
  active: boolean;
  showInPublicationFilter: boolean;
  profileUrl?: string;
}

// Confirmed publication filter members without a People profile.
export const labMembers: LabMember[] = [
  { authorId: 'sahakyan-mikayel-t', nameEn: 'Mikayel Sahakyan', surname: 'Sahakyan', active: true, showInPublicationFilter: true },
];

export function publicationMembers(papers: IndexedPublication[], members: LabMember[]) {
  const seen = new Set<string>();
  return members.filter(member => {
    if (seen.has(member.authorId)) throw new Error(`Duplicate lab member: ${member.authorId}`);
    seen.add(member.authorId);
    return member.active && member.showInPublicationFilter;
  }).map(member => ({
    ...member,
    count: papers.filter(p => p.authorIds.includes(member.authorId)).length,
  })).sort((a, b) => a.surname.localeCompare(b.surname, 'en') || a.nameEn.localeCompare(b.nameEn, 'en'));
}
