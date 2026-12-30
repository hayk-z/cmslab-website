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

// Only confirmed members belong here. Leave unverified profile fields absent.
export const labMembers: LabMember[] = [
  { authorId: 'avetisyan-vahagn', nameEn: 'Vahagn Avetisyan', surname: 'Avetisyan', active: true, showInPublicationFilter: true },
  { authorId: 'chobanyan-mikayel-s', nameEn: 'Mikayel Chobanyan', surname: 'Chobanyan', active: true, showInPublicationFilter: true },
  { authorId: 'hunanyan-areg-a', nameEn: 'Areg Hunanyan', surname: 'Hunanyan', active: true, showInPublicationFilter: true },
  { authorId: 'jouypazadeh-hamidreza', nameEn: 'Hamid Jouypazadeh', surname: 'Jouypazadeh', active: true, showInPublicationFilter: true },
  { authorId: 'khachatryan-luiza-g', nameEn: 'Luiza Khachatryan', surname: 'Khachatryan', active: true, showInPublicationFilter: true },
  { authorId: 'piyanzina-irina-i', nameEn: 'Irina Piyanzina', surname: 'Piyanzina', active: true, showInPublicationFilter: true },
  { authorId: 'sahakyan-mikayel-t', nameEn: 'Mikayel Sahakyan', surname: 'Sahakyan', active: true, showInPublicationFilter: true },
  { authorId: 'zakaryan-hayk-a', nameEn: 'Hayk Zakaryan', surname: 'Zakaryan', active: true, showInPublicationFilter: true },
];

export function publicationMembers(papers: IndexedPublication[], members = labMembers) {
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
