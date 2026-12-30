# CMSLab development guide

This is the official bilingual website of an academic research laboratory.
Work incrementally on the user's current request. Treat planned features as
guidance for future work and implement them only when requested.

## Laboratory identity

| Field | Official details |
| --- | --- |
| English name | Computational Materials Science Laboratory |
| Armenian name | Հաշվարկային Նյութագիտության Լաբորատորիա |
| Abbreviation | CMSLab |
| Affiliation | Yerevan State University → Institute of Physics → Center of Materials Science and Nanotechnology |
| Preferred future domain | `cmslab.am` |
| Repository | [hayk-z/cmslab-website](https://github.com/hayk-z/cmslab-website) |

## Architecture

- Use the installed Astro version and its conventions, strict TypeScript, npm and static site generation.
- Build reusable Astro components with semantic HTML5 and modern native CSS. Define design tokens with CSS custom properties.
- Minimize client-side code. Use vanilla JavaScript or TypeScript for interactivity.
- Keep the architecture simple and dependencies minimal. Introduce React, Vue, Tailwind, Bootstrap, backend services or databases only if explicitly requested.
- Plan for GitHub Pages project hosting, automated builds with GitHub Actions and a future custom domain. Use configured site and base values for links and assets. Avoid hardcoded deployment URLs and base paths.

## Languages and navigation

- Support English (`en`, default) and Armenian (`hy`) across the entire site. Route the site root `/` to `/en/`.
- Mirror every English route under `/hy/` with the same slug. The language switcher should keep visitors on the equivalent page whenever a translation exists.
- Share layouts across languages. Centralize navigation and interface labels in translation dictionaries. Keep translated content separate from shared scientific data.
- In both languages, place Join Us between News and Contact on desktop and mobile. Use the same link styling, hover and active underlines as the other sections. Omit button styling and icons.
- Use UTF-8, set `<html lang="en">` or `<html lang="hy">` as appropriate and provide localized SEO metadata for each page.

## Required sections

| Section | English route | Armenian route | Content and features |
| --- | --- | --- | --- |
| Home | `/en/` | `/hy/` | Lab introduction, research highlights, latest publications and news |
| Research Areas | `/en/research/` | `/hy/research/` | Research directions, scientific illustrations, ongoing work and related publications |
| People | `/en/people/` | `/hy/people/` | Principal investigator, researchers, PhD students, other students and alumni |
| Publications | `/en/publications/` | `/hy/publications/` | Group by year, link DOIs and PDFs, support search and filtering, and plan for future BibTeX import and management |
| Projects | `/en/projects/` | `/hy/projects/` | Grants, funded projects, collaborations, funding agencies and timelines |
| Facilities | `/en/facilities/` | `/hy/facilities/` | Equipment, laboratory infrastructure, computational resources, hardware and software |
| News | `/en/news/` | `/hy/news/` | Conferences, scientific achievements, announcements and lab activities |
| Join Us | `/en/join-us/` | `/hy/join-us/` | Open positions, student opportunities and application information |
| Contact | `/en/contact/` | `/hy/contact/` | Lab address, email, map, institutional and academic social profiles |

## Scientific content and data

- Display “Optical and Photovoltaic Materials” and “Օպտիկական և ֆոտովոլտային նյութեր” for the existing `optoelectronics-photonics` area. Keep its slug, URLs and index mappings stable.
- Publication lists must never use individual numbering or reserve space for it, including filtered and pre-lab results, homepage, research areas and future profiles. Group the bibliography by year and show localized counts of matching publications in each year heading. Keep four-digit years unbroken.
- Keep exactly one editable bilingual Markdown file per profile in `src/content/people/`. Generate listings, localized profile routes and the publication roster from this collection. Respect group, order and visibility fields. Keep the editing template outside the collection and maintain the Armenian guide when its schema changes.
- Only confirmed, active members in the People collection or the profile-less fallback registry (`src/data/labMembers.ts`) with `showInPublicationFilter` enabled may appear in the author dropdown. Sort by surname and compute counts from all papers. Never infer membership from publication frequency. Keep all collaborators searchable by name and alias, and preserve original bylines and BibTeX exports.

- Use Markdown and Astro content collections so lab members can update structured content independently of layouts. Never hardcode researchers, publications, projects or news in page templates.
- Use stable, unique identifiers to link researchers, publications, projects and research directions.
- Never invent publications, results, grants, funding information, researcher identities or institutional details. Clearly label temporary placeholders.
- Never commit secrets or unpublished research data.

## Design and accessibility

Aim for a credible, contemporary scientific identity with generous whitespace,
clear hierarchy, consistent spacing and alignment, and high-quality scientific
illustrations. Start with these adjustable CSS tokens.

| Role | Custom property | Initial value |
| --- | --- | --- |
| Primary navy | `--color-primary` | `#10233E` |
| Accent blue | `--color-accent` | `#245DE7` |
| Light blue | `--color-light-blue` | `#E8F0FF` |
| Secondary text | `--color-text-secondary` | `#5E6D81` |
| Background | `--color-background` | `#F8F9FB` |
| White | `--color-white` | `#FFFFFF` |

- Use modern, legible typography in both scripts. Consider Inter and Noto Sans Armenian first.
- Check responsive layouts on desktop, tablet and mobile in both languages.
- Follow accessibility best practices. Verify color contrast and keyboard navigation. Keep transitions and animations subtle and respect reduced-motion preferences.
- Optimize images and scientific visualizations. Plan for a future interactive 3D atomic or crystal structure on the homepage.
- CMSLab has no official logo yet. Wait for a separate design task before creating a final logo.

## Development workflow

- Keep code readable and maintainable. Use descriptive file and variable names and document important architectural decisions.
- Preserve unrelated files. Explain significant changes and report errors.
- Integrate all sections into this existing Astro project and use a single development server at `http://localhost:4321`. Check its status before starting it and reuse the running server whenever possible. Never start a separate server for a section or silently switch ports. If another application owns port 4321, report the conflict.
- After a change, verify the actual content on localhost in both languages. For a new content collection, check visible records and individual routes. If the running server has an outdated collection, restart it from the project root and repeat the live checks.
- Start the dev server in background mode. Use the project's npm script to run the local Astro CLI.
- Run `npm run build` after meaningful code changes.

| Action | npm command | Astro CLI equivalent |
| --- | --- | --- |
| Start | `npm run dev -- --background` | `astro dev --background` |
| Check status | `npm run dev -- status` | `astro dev status` |
| View logs | `npm run dev -- logs` | `astro dev logs` |
| Stop | `npm run dev -- stop` | `astro dev stop` |

## Astro references

Consult the relevant [Astro documentation](https://docs.astro.build) before working on each topic.

- [Pages, dynamic routes and middleware](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Native CSS and styling](https://docs.astro.build/en/guides/styling/)
- [Internationalization](https://docs.astro.build/en/guides/internationalization/)
- [Framework components](https://docs.astro.build/en/guides/framework-components/) only when explicitly requested
