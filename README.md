# CMSLab website

## Adding a publication

1. Add a UTF-8 `@article` or `@incollection` to `src/data/publications.bib`. Use a unique, stable citation key made of letters, digits, hyphens, underscores or periods. The key also names the individual download. Keep the original title and author order, separating authors with `and`. Include the year and the journal or booktitle. Supply a bare DOI and other fields only when known.
2. Set `keywords = {cmslab}` or `keywords = {pre-lab}`. Place newer papers first within each year. Both languages use this order and the homepage shows the first three laboratory papers after sorting by year.
3. Optionally add the key to `src/data/publicationMetadata.ts` with an HTTPS `pdfUrl`, verified `areas` from `src/data/researchAreas.ts`, or `formulas`. For example, `Li_{6}PO_{5}I` marks subscripts in the exact title fragment `Li6PO5I`. Use `^{...}` for superscripts. List fragments in title order. These annotations affect display only. The area selector appears once every laboratory publication has an area.
4. Run `npm test` and `npm run build`. Review bibliography warnings and check the two localized Publications pages. The build generates the complete and individual BibTeX downloads under `dist/bib/` without external lookups.

## Commands

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm test`                | Checks bibliography processing                  |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |
