# Editing People and Projects

## People

Copy `templates/person-template.md` to `src/content/people/<slug>.md`. Give the person a unique lowercase slug and supply their English and Armenian name, position and available information. Edit the two biography fields, `biography.en` and `biography.hy`, in the same file. Use `|` for multiline text. Omit unknown information.

Set `group` to `head`, `researcher`, `phd`, `masters`, `undergraduate` or `alumni`. The `order` field sorts within a group. To move a member to Former Members, use `group: alumni`, update both positions and keep `active: true` so the profile and historical links stay available. Keep the person's slug and confirmed publication author ID stable.

Put a new portrait in `public/images/people/` and change `photo` to its path starting with `/images/people/`. This also replaces an initials image. Adjust `photoPosition` if needed. See the [Armenian People guide](docs/PEOPLE_GUIDE.md) for more examples.

## Projects

Copy a similar Markdown file in `src/content/projects/`. Choose a unique filename and `slug`, even for a grant without an ID. Edit both translations of the title, period and funder. Leave unknown grant IDs, periods and agencies blank or omit those fields. Keep funding amounts private.

- Use `kind: research`, `postdoc`, `training` or `infrastructure` to select the filter category.
- Use `status: ongoing` for Current Projects. Change it to `archived` when the project finishes. Dates and `sortYear` affect display and ordering only.
- Use the person's profile slug for `leadId` when the lead is known. List other associated researchers under `memberIds`. For example, `memberIds: [mikayel-chobanyan]`. Both language versions link the project and profile automatically.
- Set `visible: false` to hide a project from the directory and profiles.

Run `npm run build` and check both languages on the existing server at `http://localhost:4321`. Open People and Projects, follow the researcher and grant links, and try the category filter.

## Collaborators

Copy a Markdown file in `src/content/collaborators/`. Give it a unique slug, set its display order, and fill in the English and Armenian name, role, academic position and affiliation. Set `profileUrl` to the institutional profile and keep the original portrait URL in `photoSource`. The People page lists these records separately before Former Members.

For a local review image, put the file in `public/images/collaborators/preview/` and set `photo` to `/images/collaborators/preview/filename.jpg`. Preview images stay out of Git and production builds. Production displays initials from the localized name. Omitting the photo also works. Once reuse permission is confirmed, move the approved image directly into `public/images/collaborators/` and update its Markdown path.

## Academic profile links

Edit the optional `profiles` mapping in the person's or collaborator's Markdown frontmatter. Use one verified URL per platform. For example:

```yaml
profiles:
  ORCID: https://orcid.org/0000-0001-7082-9728
  Google Scholar: https://scholar.google.com/citations?user=PqAlzTcAAAAJ
```

Icon labels include `Google Scholar`, `ORCID`, `Scopus`, `ResearchGate`, `LinkedIn`, `GitHub`, `Personal website` and `Institutional profile`. Other existing labels, such as Web of Science, use a general external-link icon. Collaborators already have an institutional link in `profileUrl`; enter it there once. Omit unknown identifiers. The shared component displays available links on cards and on internal members’ individual profiles.

## News

Copy the entire `templates/news-article/` folder into `src/content/news/<slug>/`. Use a unique lowercase, hyphenated slug. The directory name is the URL segment for both languages. Put the English title, summary, optional caption and Markdown article text in `en.md`, and their Armenian counterparts in `hy.md`.

Edit the shared `publication` block in `en.md`. Quote the publication date as `"YYYY-MM-DD"`. Choose `publications`, `conferences`, `grants`, `awards`, `labLife` or `announcements`. An optional `externalUrl` appears on both article pages. To add a cover, place the image in `public/images/news/` and set `cover: /images/news/filename.jpg`. Add a localized caption in each file where appropriate.

Set `draft: false` once both translations are ready. Set it back to `true` to unpublish the listing, both article routes and the homepage item on the next build. `featured: true` labels a card. Publication date determines the list order and latest three homepage items.

## Open positions

Add one Markdown file per confirmed vacancy in `src/content/vacancies/`. Supply `title` and `description`, each with `en` and `hy` strings. Set `active: true` to display the position on Join Us, or `active: false` to withdraw it. The application instructions use the shared contact email.

## Contact and footer

The visible head profile (`group: head` in `src/content/people/`) supplies the name, profile URL and institutional email for Contact, Join Us and the footer. Edit the bilingual address or campus marker in `src/data/contact.ts`. Edit the affiliation and interface labels in `src/i18n/en.ts` and `src/i18n/hy.ts`. The footer year updates at build time.
