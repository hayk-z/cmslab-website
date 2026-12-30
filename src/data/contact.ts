import { getPeople } from '../lib/people';

// The public head profile supplies the name, email and localized profile destination.
export async function getLabContact() {
  const head = (await getPeople()).find(person => person.active && person.group === 'head');
  if (!head?.email) throw new Error('Contact: an active head profile with an institutional email is required.');
  return { head, email: head.email, mailto: 'mailto:' + head.email };
}

export const address = {
  en: ['1 Alex Manoogian Street', 'Yerevan 0025, Armenia'],
  hy: ['Ալեք Մանուկյան 1', 'Երևան 0025, Հայաստան'],
};
// Yerevan State University campus, OpenStreetMap way 492129643.
const latitude = 40.18157;
const longitude = 44.52643;
const bounds = [longitude - 0.005, latitude - 0.003, longitude + 0.005, latitude + 0.003];
export const campusMap = {
  embed: 'https://www.openstreetmap.org/export/embed.html?' + new URLSearchParams({
    bbox: bounds.join(','), layer: 'mapnik', marker: [latitude, longitude].join(','),
  }),
  link: `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`,
};
