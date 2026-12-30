import type { Locale } from '../i18n/locales';

type LocalizedText = Record<Locale, string>;
interface Facility {
  icon: 'rack' | 'cluster' | 'gpu';
  title: LocalizedText;
  description: LocalizedText;
  link?: { url: string; label: LocalizedText };
}

export const facilitiesIntro = {
  title: { en: 'Facilities', hy: 'Հաշվողական ենթակառուցվածք' },
  heading: { en: 'Computational Resources', hy: 'Հաշվողական ռեսուրսներ' },
  description: {
    en: 'CMSLab has access to high-performance computing infrastructure for first-principles calculations, atomistic simulations and machine learning.',
    hy: 'Լաբորատորիան օգտագործում է բարձրարտադրողական հաշվողական ենթակառուցվածքներ՝ առաջին սկզբունքներից հաշվարկների, ատոմային մոդելավորման և մեքենայական ուսուցման համար։',
  },
} satisfies Record<string, LocalizedText>;

export const facilities: Facility[] = [
  {
    icon: 'rack',
    title: { en: 'YSU Supercomputer', hy: 'ԵՊՀ գերհամակարգիչ' },
    description: {
      en: 'Shared high-performance computing infrastructure at Yerevan State University.',
      hy: 'Երևանի պետական համալսարանի բարձրարտադրողական հաշվողական ենթակառուցվածք։',
    },
    link: {
      url: 'https://ysu-research-showcase.yerevann-3688.chatgpt.site/?project=slurm-17',
      label: { en: 'Explore research', hy: 'Ծանոթանալ հետազոտություններին' },
    },
  },
  {
    icon: 'cluster',
    title: { en: 'Aznavour Supercomputer', hy: '«Ազնավուր» գերհամակարգիչ' },
    description: {
      en: 'Access to national supercomputing resources for large-scale scientific calculations.',
      hy: 'Ազգային գերհամակարգչային ռեսուրսների օգտագործում՝ լայնածավալ գիտական հաշվարկների համար։',
    },
    link: {
      url: 'https://anscc.sci.am/',
      label: { en: 'Visit website', hy: 'Այցելել կայք' },
    },
  },
  {
    icon: 'gpu',
    title: { en: 'CMSLab Computing Resources', hy: 'Լաբորատորիայի հաշվողական ռեսուրսներ' },
    description: {
      en: 'Dedicated laboratory infrastructure featuring an NVIDIA H100 GPU and approximately 128 CPU cores.',
      hy: 'Լաբորատորիայի սեփական հաշվողական ենթակառուցվածք՝ մեկ NVIDIA H100 գրաֆիկական պրոցեսորով և մոտ 128 պրոցեսորային միջուկով։',
    },
  },
];
