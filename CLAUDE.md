# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A personal blog (`blog.sandlada.com`) built on Astro 6 — static site output (`output: "static"`), MDX-rendered articles, Tailwind CSS 4 for layout, Material Design 3 styling via `@sandlada/material-design-css`, and `@material/web` + a custom MDC (`@sandlada/mdc`) component layer for interactive UI. All articles share a single frontmatter schema in `src/content.config.ts` and are addressed by a nanoid `id`, not by slug.

## Commands

```sh
npm install              # install dependencies
npm run dev              # start dev server at http://localhost:4321
npm run build            # static build → dist/
npm run preview          # preview the built site locally
npm run astro ...        # pass-through to Astro CLI (e.g. astro check)
npm run guid             # print a fresh nanoid (use as an article id)

npm run test             # run Vitest unit and content tests
npm run test:content     # run article content tests only

npm run bundle:dc        # rebuild public/vendor/document-context.js from scripts/dc-entry.js
npm run bundle:mcu       # rebuild public/vendor/material-color-utilities.js from scripts/mcu-entry.js
npm run bundle:vendor    # run both bundles above
```

Automated tests run via Vitest (`vitest.config.ts`); run `npm test` alongside `npx astro check` for verification.

## Architecture

### Page composition

Three-level layout stack:

- **`RootHTMLLayout.astro`** — `<html>` shell. Sets up the Material 3 dynamic theme (via `MaterialColorService` reading `document[ContextSymbol].getThemeConfig()`), importmap for vendor JS, the `font:attribute-change` event bus, and default-triggering of `theme:generate`. Defines four head/body slots (`before-head`, `head`, `after-head`, `before-body`, `body`, `after-body`). Props `lang`, `language`, `font`, `autoGenerateTheme`.
- **`NavigationablePageLayout.astro`** — responsive slot grid; mounts `mdc-navigation-rail` ≥1200px, `mdc-navigation-bar` <1200px (horizontal between 840–1200px, vertical below). Uses `nanostores` `atom()` flags and a `ResizeObserver` on `document.documentElement`.
- **`ArticleLayout.astro`** — article-specific composition. Receives `{entry, Content, headings, relatedArticles, resolvedReferences}` from the page route. Disables `autoGenerateTheme` and instead derives the source color from the article cover image via `sourceColorFromImage`. Emits JSON-LD (`Article` schema) and full OG tags. Wraps content tables in `.table-wrapper` for scroll, styles Shiki code blocks per light/dark, and lays out the heading outline sticky on ≥840px.

Article URL is `/article/<nanoid-id>/` — see `src/pages/article/[id].astro`. All cross-route redirects from legacy slugs live in `astro.config.mjs` `redirects`. The id-to-legacy-slug map is mirrored in `ids.md`.

### Pages (`src/pages/`)

- `index.astro` — homepage, sorts all articles by `publishedAt`, splits into `theLatestArticle` (top 4) + `featuredArticles` (`status.isFeatured`).
- `articles.astro` — full article list with a client-side `SearchBar` filter over a serialized, injected `articles` array (title, description, keywords, author, body, publishedAt).
- `article/[id].astro` — `getStaticPaths` over `getCollection('articles')`. Calls `Article.GetRelatedArticles(id)` and `Article.GetReferencedReferences(references)`, then `<ArticleLayout>` with `render()` output.

### Content collection (`src/content.config.ts`)

Single collection `articles` loaded by glob `./src/content/articles/**/*.{md,mdx}`. The schema is the contract every article must satisfy — read it before authoring anything new. Key fields:

- **`id`** (nanoid, `readonly`) — used in the URL. The `npm run guid` script prints one for new articles.
- **`category`** — string hierarchy (e.g. `["programming/ddd"]`); purely informational, doesn't drive routes.
- **`order`** — float, smaller = earlier. Power-of-2 fractions for inserts (1, 1.25, 1.5, 1.75, 1.875, 2, …).
- **`related`** — array of other article ids.
- **`references`** — array of `{id?, url?}`; at least one of `id` or `url` is required (`.refine` validation).
- **`status.{isDraft, isVisible, isFeatured}`** — drives visibility/filtering on listing pages.
- **`meta.{title, description, author, keywords, createdAt, publishedAt, updatedAt, language}`** — dates are `z.coerce.date()` so strings like `2026-7-1` work.
- **`hasOverview` + `overview`** — if true, `overview` must be non-empty.
- **`hasCover` + `cover.{image, alt}`** — image is `image()` so relative paths inside the article folder resolve. Cross-file validation enforces consistency.

### Article helpers (`src/modules/article/Article.ts`)

Static facade over `getCollection('articles')`:
- `GetAllArticles()`, `SortByPublishTime()`, `GetFeaturedArticles()`
- `GetRelatedArticles(id)` — resolves the `related[]` id list to entries, skipping missing.
- `GetReferencedReferences(references)` — merges each reference with its resolved internal entry (`id`) or keeps external `url`.

### Components of note

- `src/components/code-block/CodeBlock.astro` — interactive Sandpack editor (`client:load`) for live TS/JS examples.
- `src/components/navigation/NavigationBar.astro` / `NavigationRail.astro` — render MDC nav widgets from `navigation-link.ts`.
- `src/components/hct-picker/HctPickerDialog.astro` + `HctPickerIconButton.astro` — runtime theme editor (drives `theme:generate`).
- `src/components/page-header/`, `page-footer/`, `search-bar/`, `font/` — utility chrome.
- `src/modules/article-page/` — `ArticlePage` (slot wrapper), `ArticleOverview`, `ArticleImage`, `ArticleHeading`, `HeadingNavigator` (mobile only), `ArticleOutline` (desktop sticky), `ArticleShareButton`, `ArticleFontRadioGroup`, `RelatedArticles`, `ReferencesSection`.
- `src/modules/article/` — `ArticleCard.astro`, `TheLatestArticleShow.astro`, and the `Article.ts` helper above.
- `src/modules/SwitchThemeIconButton.astro` — opens the HCT picker.

### Styling

`src/styles/global.css` declares Tailwind layers and Material token imports (`color`, `motion`, `shape`, `spacing`, `typography`). Tailwind plugins come via `@tailwindcss/vite` in `astro.config.mjs`. Breakpoints: sm 600, md 720, lg 840, xl 1200 (note: lg here is not Tailwind default). Use `@apply` for typography utilities (e.g. `headline-large`, `body-medium`, `title-small`, `display-small`) and `bg-surface-container`, `text-on-surface-variant`, etc. for Material token references.

### Vendor bundles

`public/vendor/document-context.js` and `public/vendor/material-color-utilities.js` are pre-bundled via esbuild (see `npm run bundle:vendor`) and loaded through the importmap in `RootHTMLLayout.astro`. They back the theme generator at runtime. The `/public/vendor` directory is gitignored-redundant content that must stay in sync with the deps — re-run `bundle:vendor` if those underlying packages change.

### Authoring workflow

1. `npm run guid` to mint an `id`.
2. Drop a new `.mdx` under `src/content/articles/<category>/...` (or use `create-template.js` to stamp a skeleton into `src/content/articles/template.mdx`, then rename).
3. Fill the frontmatter per `ArticleSchema`; imports of components go below the frontmatter as MDX.
4. Add the legacy slug → id redirect to `astro.config.mjs` and to `ids.md` only if you want to preserve an old URL.
5. The dev server picks it up — no manual registration.

## Misc / conventions

- `package-lock.json` is gitignored.
- Editor config: LF, 4-space, single quotes, `insert_final_newline`, `trim_trailing_whitespace`. Markdown files disable line-length and trailing-whitespace trimming.
- VS Code: `astro-build.astro-vscode` recommended.
- The site uses trailing slashes everywhere (`trailingSlash: "always"`).
- The `.env` file holds Cloudflare R2 credentials for `upload-articles.js` / `download-articles.js`; never commit secrets.

## Engineering, Testing & Version Control Standards

- **Design & Architecture**: Prefer FP (pure functions, immutable data, isolated I/O boundaries); keep Cyclomatic Complexity low; eliminate Data Clumps, God Objects, Shotgun Surgery, Primitive Obsession, and Feature Envy. Enforce SSOT, Illegal States Unrepresentable, Bounded Contexts, and Anti-Corruption Layers at external boundaries.
- **Error Handling**: Fail-Fast with Zero Fallbacks — validate preconditions at boundaries and throw explicitly instead of silent defaults or degraded fallbacks.
- **Testing**: Follow TDD & Black-Box Testing (test public contracts and observable behavior, not private internals) structured around the Test Pyramid.
- **Version Control**: Conventional Commits `{type}: {message}` or `{type}({scope}): {message}` (`type`: `feat | chore | docs | refactor | fix | ai | test | extension`, optional `scope`); branches `{type}/{name}`; stage only target files (`git add <file>...`), never `git add -A` or `git add .`.
