# CMSLab website

## Adding a publication

1. Add a UTF-8 `@article` or `@incollection` to `src/data/publications.bib`. Use a unique, stable citation key made of letters, digits, hyphens, underscores or periods. The key also names the individual download. Keep the original title and author order, separating authors with `and`. Include the year and the journal or booktitle. Supply a bare DOI and other fields only when known.
2. Set `keywords = {cmslab}` or `keywords = {pre-lab}`. Place newer papers first within each year. Both languages use this order and the homepage shows the first three laboratory papers after sorting by year.
3. Run `npm run publications:update`. Review the changes to [the index](src/data/publicationIndex.json) and [validation report](reports/publication-index.md). The command runs offline. It adds new records, preserves existing assignments and reports orphaned records. Duplicate DOIs, duplicate keys and conflicting bylines stop the update before writing.
4. Review the author IDs and area suggestions as described below. Optionally add an HTTPS `pdfUrl` or `formulas` to `src/data/publicationMetadata.ts`. For example, `Li_{6}PO_{5}I` marks subscripts in the exact title fragment `Li6PO5I`. Use `^{...}` for superscripts. List fragments in title order. Annotations affect display only.
5. Rerun `npm run publications:update`, then `npm test` and `npm run build`. Commit the bibliography, curated index and regenerated report together. The site builds the full and individual BibTeX downloads under `dist/bib/` from the original file.

## Reviewing the index

- Keep author IDs stable when changing a display label. Each publication's `authorIds` must follow the original byline exactly. The updater matches unambiguous aliases, equivalent punctuation and full names. New identities start with `review: true`. Check evidence such as a publisher byline or ORCID before merging. To merge, add the aliases to the retained identity, replace the other ID in every affected byline, then remove the redundant record. For namesakes, keep distinct IDs and select the right ID in each publication. Use `scoped: true` for citation-specific corrections that should not match future abbreviated aliases.
- Use the exact slugs in [researchAreas.ts](src/data/researchAreas.ts) for `researchAreas`. Choose all applicable areas after reviewing the work. The updater lists phrase-based suggestions in the report only. Unassigned papers use `[]` and `reviewAreas: true`. Reviewed assignments can use `reviewAreas: false`. Any assigned tags appear on the site even when flagged for review.
- For a corrected byline or DOI, reconcile the corresponding index entry manually. Investigate retained unmatched keys before deleting or renaming them. The update command never edits BibTeX.
- Share filtered views using `q`, `year`, `author` (ID), `area` (slug) and `sort` (`oldest` or `newest`). For example, `/en/publications/?author=zakaryan-hayk-a&area=energy-storage`. The language switch retains the filters.

## Laboratory author filter

Add confirmed members to `src/data/labMembers.ts` using their exact `authorId` from the publication index. Supply the full `nameEn`, sorting `surname`, and verified `nameHy`, `position` and `profileUrl` when available. English is the fallback for an unavailable Armenian name. Set both `active` and `showInPublicationFilter` to true to display a member. Set the visibility flag to false to hide a member, or mark a former member inactive. Keep the author index and historical citations intact.

The selector counts every publication for each member, including pre-lab work. General search covers all authors. The bibliography groups unnumbered entries by year and updates each year’s count as filters change. The Optical and Photovoltaic Materials area retains the slug `optoelectronics-photonics`.

## Commands

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm test`                | Checks bibliography processing                  |
| `npm run publications:update` | Updates the index and review report         |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |
