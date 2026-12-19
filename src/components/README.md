# as-folio Components

Component inventory for the as-folio template. Components are organized by domain.

---

## Layout Components (`src/layouts/`)

### `Base.astro`
Root HTML shell used by all pages. Manages `<head>`, meta tags, analytics, dark mode,
View Transitions, and global scripts.

**Props:**
- `title?: string` — Page title (defaults to `site.author.name`)
- `description?: string` — Meta description
- `image?: string` — OG image URL or path
- `noindex?: boolean` — Add `noindex, nofollow` robots tag
- `robots?: string` — Override full robots tag string
- `lang?: string` — `<html lang>` value; defaults to `site.lang` (posts pass their `lang` frontmatter)
- `isHome?: boolean` — Injects `Person` JSON-LD when true (homepage only)

**Named slots:**
- `head` — Inject additional `<head>` content (JSON-LD, citation meta tags)

---

### `Page.astro`
Standard page layout. Wraps `Base.astro` with a `.page-container` centred column and
passes all props through.

**Props:** Same as `Base.astro`

**Named slots:** `head`

---

### `Post.astro`
The essay layout for Writing — narrow reading column, sticky TOC in the left gutter on wide
screens, `ArticleHeader` / body / `ArticleFooter`, reading progress bar, and the shared widget
layer (head + body) described below.

**Props:**
- `post: CollectionEntry<'posts'>` — The post entry from the `posts` collection
- `headings?: MarkdownHeading[]` — Headings array (passed from MDX `getHeadings()` or
  Astro's `render()` result) used to build the TOC

---

### `Distill.astro`
Distill-style technical layout for research write-ups: authors block, citations, notebook cells,
wide figures. It consumes the same `ArticleWidgets` layer as the essay layout, so frontmatter
widgets (Mermaid, Plotly, Vega, TikZJax, …) behave identically on both.

**Props:**
- `post: CollectionEntry<'posts'>` — Post data (must have `layout: distill` in frontmatter)
- `headings?: MarkdownHeading[]`

---

## Global Components (`src/components/`)

### `Navbar.astro`
Site navigation bar. Renders items from `site.navbar.items`, which supports plain links
and dropdown groups (max 2 levels). Includes dark mode toggle and search trigger.

No props — reads from `site.ts` directly.

---

### `Footer.astro`
Concise site footer: © YEAR NAME on the left, then a link row (RSS, GitHub, Scholar, ORCID,
email, CV) built from `site.socials` — only the entries that are actually configured are shown.
`site.footer.text` appends optional HTML after the copyright; `site.footer.position` controls
sticky/normal/hidden.

No props.

---

### `Pagination.astro`
Previous / Next page links for paginated listing pages.

**Props:**
- `prevUrl?: string` — URL of the previous page
- `nextUrl?: string` — URL of the next page
- `currentPage: number`
- `totalPages: number`

---

### `ThemeToggle.astro`
Sun/moon button that toggles `data-theme` between `'light'` and `'dark'` and saves the
preference to `localStorage`.

No props — embedded inside `Navbar.astro`.

---

### `Giscus.astro`
Giscus (GitHub Discussions) comment widget. Reads all configuration from `site.giscus`.
Only renders when `site.giscus.enabled` is `true`.

No props.

---

### `SocialLinks.astro`
Row of social icon links (GitHub, ORCID, Scholar, etc.). Reads from `site.socials`.

No props.

---

### `ReadingProgress.astro`
Thin progress bar at the top of the viewport showing scroll position. Only shown on
blog posts when `site.features.progressBar` is `true`.

No props.

---

### `TOC.astro`
Table of contents sidebar (desktop only). Highlights the active heading as the user
scrolls.

**Props:**
- `headings: MarkdownHeading[]`

---

### `Figure.astro`
Accessible `<figure>` wrapper with optional caption.

**Props:**
- `src: string` — Image path
- `alt: string`
- `caption?: string`
- `class?: string`

---

### `Tabs.astro`
Tab switcher component for MDX posts. Children are slotted in and shown/hidden by the
active tab.

**Props:**
- `labels: string[]` — Tab labels in order

---

### `VideoEmbed.astro`
Lazy-loaded YouTube/Vimeo embed that respects `site.features.videoEmbedding`.

**Props:**
- `src: string` — Video URL

---

### `AudioPlayer.astro`
HTML5 `<audio>` player with a minimal UI.

**Props:**
- `src: string` — Audio file URL

---

### `JupyterNotebook.astro`
Renders a Jupyter notebook (`.ipynb`) as HTML inside a post.

**Props:**
- `src: string` — Path to the `.ipynb` file (relative to `public/`)

---

## Home Components (`src/components/home/`)

Homepage sections, composed by `src/pages/index.astro` in the order fixed by the spec:
hero → identities → latest writing → selected research → selected projects → now/reading.
Every section reads its copy from `site.home` and its content from a collection or BibTeX file;
none of them embeds a user-visible string.

### `Hero.astro`
Name (serif), two taglines, one sentence, the `site.home.cta` links, and the social row.
No props.

### `IdentityGrid.astro`
The three identities from `site.home.identities` — equal cards on desktop, stacked on mobile.
No props.

### `LatestWriting.astro`
Newest `site.home.limits.writing` published posts: date, title, deck, category, reading time.
No props.

### `SelectedResearch.astro`
Newest `site.home.limits.research` BibTeX entries with `selected = {true}`, with paper/code/
project links when present.
No props.

### `SelectedProjects.astro`
First `site.home.limits.projects` projects by `importance`, as compact cover cards.
No props.

### `NowReading.astro`
Current threads of thought (`site.home.thinking`) plus the books with `status: reading`, and a
link to `/reading/`.
No props.

---

## Common Components (`src/components/common/`)

### `SectionHeader.astro`
Homepage section heading with an optional "view all" link.

**Props:**
- `title: string` — heading text (from `site.home.sections`)
- `viewAllHref?: string` — omit to render the heading alone
- `viewAllLabel?: string` — defaults to `site.home.sections.viewAll`

---

## Writing Components (`src/components/writing/`)

### `ArticleWidgets.astro`
The single place where frontmatter-driven article enhancements are loaded — Mermaid, Chart.js,
ECharts, Vega/Vega-Lite, Plotly, pseudocode.js, Typograms, TikZJax, Leaflet, img-comparison,
diff2html, PhotoSwipe gallery, Disqus, the code-copy button, and medium-zoom.

Both layouts render it twice: `part="head"` inside `<Fragment slot="head">` (ordered CDN loads
for vega and TikZJax) and `part="body"` after the article. Scripts scope themselves to
`.article-body`, which both layouts mark on their content container.

**Props:**
- `post: CollectionEntry<'posts'>` — the widget flags come from `post.data`
- `part?: 'head' | 'body'` — defaults to `body`

---

### `ArticleHeader.astro`
Essay article header: category link, serif title, deck, and the `date · N min · updated` line.

**Props:**
- `category: string`, `title: string`, `date: Date`, `readingTime: number`
- `deck?: string`, `lastmod?: Date`

---

### `ArticleFooter.astro`
Everything after the article body: tags, series navigation, previous/next, related writing, the
share row, and the optional comment thread.

**Props:**
- `post: CollectionEntry<'posts'>`
- `allPosts: CollectionEntry<'posts'>[]` — all published posts, newest first
- `canonicalURL: string`

---

### `SeriesNav.astro`
Series position (`Series: <name> · 2/5`) and links to the neighbouring instalments.

**Props:** `post`, `allPosts`

---

### `PostNav.astro`
Previous (older) / next (newer) post links.

**Props:** `post`, `allPosts` (newest first)

---

### `CategoryFilter.astro`
The Writing filter chips: `All` plus the five categories from `src/config/writing.ts`.

**Props:**
- `active?: string` — category currently being viewed

---

### `PostCard.astro`
One row in a Writing list: date, title, deck, `category · N min`, optional thumbnail. Used by the
Writing index, the category/tag/year archives and their paginated pages, and the homepage's
latest-writing section.

**Props:**
- `post: CollectionEntry<'posts'>` (or a synthetic external-post object)

---

### `PostMeta.astro`
Date, tags, category, and reading-time line shown below a post title.

**Props:**
- `date: Date`
- `tags?: string[]`
- `category?: string` — the post's single Writing category
- `readingTime?: number` — Minutes

---

### `RelatedPosts.astro`
"You might also like" section at the bottom of a post.

**Props:**
- `posts: CollectionEntry<'posts'>[]`

---

### `SocialShare.astro`
X, LinkedIn, Facebook, and email share buttons.

**Props:**
- `title: string`
- `url: string`
- `description?: string`

---

## Research Components (`src/components/research/`)

### `ResearchCard.astro`
A research story: title, optional status label, two-sentence summary, and the resolved links
(paper / code / project / website).

**Props:**
- `title: string`, `summary: string`
- `status?: string`
- `links: Array<{ label: string; href: string }>` — resolved by the Research page

---

### `PublicationRow.astro`
One quiet publication row — year, linked title, venue abbreviation, authors, venue. Used by the
Research page and by the related-publications block on project stories; the full list with
abstracts and BibTeX stays on `/publications/`.

**Props:**
- `entry: BibEntry` (from `src/utils/bibtex.ts`)

---

## Publication Components (`src/components/publications/`)

### `BibSearch.tsx`
Interactive React component for the publications page. Provides client-side full-text
search, year filtering, and expandable abstract/BibTeX panels.

**Props:**
- `entries: BibEntry[]` — Parsed BibTeX entries
- `authorLastName?: string` — Name to bold in author lists
- `labels: { abstract, bibtex, supp, searchPlaceholder, noResults }` — UI labels
- `badges: { altmetric, dimensions, googleScholar, inspirehep }` — Badge visibility
- `maxAuthorLimit?: number` — Truncate long author lists
- `thumbnails?: boolean` — Show preview images
- `previewDir?: string` — Path prefix for preview images
- `pdfDir?: string` — Path prefix for local PDFs
- `detailBase?: string` — Base path for internal publication detail pages

---

### `BadgeSet.astro`
Renders Altmetric, Dimensions, Google Scholar, and InspireHEP badge iframes for a
publication.

**Props:**
- `doi?: string`
- `scholarId?: string`
- `inspireId?: string`
- `badges: { altmetric, dimensions, googleScholar, inspirehep }`

---

## Project Components (`src/components/projects/`)

### `ProjectCard.astro`
A project card: cover (optional), title, description, GitHub link. The whole card is one link —
no click-handling script, no star counts.

**Props:**
- `project: CollectionEntry<'projects'>`

---


## CV Components (`src/components/cv/`)

### `CVSection.astro`
Renders a single CV section (e.g. Education, Experience) with a heading.

**Props:**
- `title: string`

---

### `CVEntry.astro`
Renders a single CV entry (role, dates, institution, highlights).

**Props:**
- `entry: RenderCVEntry`

---

## About Components (`src/components/about/`)

### `AboutLinks.astro`
The About page's labelled link list: the reading shelf plus every configured profile from
`site.socials` (CV, email, Scholar, ORCID, InspireHEP, GitHub, GitLab, Mastodon, Bluesky, RSS).
Labels come from `src/utils/social-links.ts`, the same helper the footer uses.

No props.

---


### `ProfilePhoto.astro`
Circular profile photo with configurable size and border.

**Props:**
- `src: string`
- `alt?: string`

---

## Search Components (`src/components/search/`)

### `SearchTrigger.astro`
Initializes ninja-keys + Pagefind for the ⌘K command palette. Must be rendered with
`transition:persist` to survive View Transitions.

No props.
