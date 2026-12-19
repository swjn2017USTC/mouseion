# Mouseion 内容维护

请先阅读 [中文操作手册](docs/MOUSEION.md)。当前版本以 `src/press/catalog.json` 中经发布的记录生成双语页面。在线后台管理日常资料。站点开关见 `src/config/site.ts` 的 `publishing`，界面翻译见 `src/press/labels.ts`。旧版 Markdown、BibTeX 和 YAML 留作原始资料，改动这些文件不会直接更新当前网站。

以下为旧版主题参考。

---

# Customization Guide

This guide walks through every aspect of personalizing your as-folio site.

---

## Table of contents

1. [Deployment config](#1-deployment-config)
2. [Site identity](#2-site-identity)
3. [Profile photo](#3-profile-photo)
4. [Social links](#4-social-links)
5. [Home and About pages](#5-home-and-about-pages)
6. [Navigation](#6-navigation)
7. [Writing](#7-writing)
8. [Notes](#8-notes)
9. [Research hub](#9-research-hub)
10. [Publications (BibTeX)](#10-publications-bibtex) — BibTeX fields, co-author links, citation badges
11. [Projects](#11-projects)
12. [CV](#12-cv)
13. [Reading](#13-reading)
14. [About](#14-about)
15. [Announcements](#15-announcements)
16. [Dark mode](#16-dark-mode)
17. [Comments (Giscus / Disqus)](#17-comments-giscus--disqus)
18. [Analytics](#18-analytics)
19. [Cookie consent](#19-cookie-consent)
20. [Search](#20-search)
21. [Deployment base path](#21-deployment-base-path)
22. [Enabling / disabling features](#22-enabling--disabling-features)
23. [Custom styles](#23-custom-styles)
24. [Footer position](#24-footer-position)
25. [Design tokens](#25-design-tokens)

---

## 1. Deployment config

Deployment is env-first. These values flow through the app like this:

```text
ASTRO_SITE / ASTRO_BASE
→ astro.config.mjs
→ import.meta.env.SITE / import.meta.env.BASE_URL
→ src/config/site.ts
```

That means `src/config/site.ts` reads the resolved deployment values, but it is not the
source of truth for them.

### Local development

Copy `.env.example` to `.env`, then set:

```dotenv
ASTRO_SITE=https://username.github.io
ASTRO_BASE=
```

For a project page:

```dotenv
ASTRO_SITE=https://username.github.io
ASTRO_BASE=/repo-name
```

Rules:

- `ASTRO_SITE` should be the site origin only, with no trailing slash
- use `ASTRO_BASE=` for root deployments
- if you accidentally set `ASTRO_BASE=/`, the config normalizes it back to `''`

### GitHub Pages

In your fork, set repository variables in **Settings** → **Secrets and variables** → **Actions**:

- `ASTRO_SITE`
- `ASTRO_BASE`

The deploy workflow reads those variables and passes them to the Astro build.

---

## 2. Site identity

Edit `src/config/site.ts`:

```typescript
export const site = {
  title: 'Your Name',
  description: 'Brief description of your site',
  lang: 'en',

  author: {
    name: 'Your Name',
    email: 'you@example.com',
    subtitle: 'Professor of Physics · MIT',
    moreInfo: `
      <p>Department of Physics</p>
      <p>77 Massachusetts Avenue</p>
      <p>Cambridge, MA 02139</p>
    `,
  },
};
```

`subtitle` and `moreInfo` support HTML.

`url` and `base` in `site.ts` are derived from Astro's resolved environment, so you normally
should not edit them directly. Use `ASTRO_SITE` and `ASTRO_BASE` instead.

---

## 3. Profile photo

Replace `public/assets/img/prof_pic.jpg` (or `.svg`, `.png`, `.webp`) with your own photo.

Update the path in `site.ts`:

```typescript
author: {
  avatar: '/assets/img/prof_pic.jpg',
}
```

Recommended: square image, at least 400×400 px.

---

## 4. Social links

Set any platform to `undefined` to hide it:

```typescript
socials: {
  email: 'you@example.com',
  github_username: 'your-github',
  x_username: undefined,               // hide X/Twitter
  linkedin_username: 'your-linkedin',
  scholar_userid: 'YOUR_SCHOLAR_ID',   // part after user= in Scholar URL
  orcid_id: '0000-0000-0000-0000',
  inspire_id: undefined,
  researchgate_username: undefined,
  arxiv_id: undefined,
  youtube_id: undefined,
  instagram_username: undefined,
  mastodon_url: undefined,
  bluesky_handle: 'you.bsky.social',
  medium_username: undefined,
  cv_pdf: '/assets/pdf/cv.pdf',        // link to your CV PDF
  rss_icon: true,
},
```

---

## 5. Home and About pages

`src/pages/index.astro` is the homepage; `src/pages/about.astro` is the About page and renders
`src/components/about/AboutIntro.astro` (name, subtitle, profile photo, biography from
`src/data/about.mdx`, social links). Edit `src/data/about.mdx` to change the bio text.

### Homepage sections

The homepage is one editorial column, composed of six components in a fixed order (spec §3):

| Section | Component | Content source |
| --- | --- | --- |
| Hero | `src/components/home/Hero.astro` | `site.author.name`, `site.home.taglines`, `site.home.tagline`, `site.home.cta`, `site.socials` |
| Three identities | `src/components/home/IdentityGrid.astro` | `site.home.identities` |
| Latest writing | `src/components/home/LatestWriting.astro` | `src/content/posts/` (newest `site.home.limits.writing`) |
| Selected research | `src/components/home/SelectedResearch.astro` | `src/data/papers.bib` entries with `selected = {true}` |
| Selected projects | `src/components/home/SelectedProjects.astro` | `src/content/projects/` (first `site.home.limits.projects` by `importance`) |
| Now | `src/components/home/NowReading.astro` | `site.home.thinking` + `src/content/books/` with `status: reading` |

All homepage copy lives under `home` in `site.ts`:

```typescript
home: {
  taglines: [
    'Computational biology · Spatial omics · AI-assisted research',
    'History · Philosophy · Political Economy',
  ],
  tagline: 'Science, tools, histories, and notes from an unfinished education.',
  cta: [
    { label: 'Research', href: '/research/' },
    { label: 'Writing', href: '/writing/' },
    { label: 'Projects', href: '/projects/' },
  ],
  showPhoto: false,              // the hero stays textual
  identities: [ /* label + items, three entries */ ],
  limits: { writing: 3, research: 4, projects: 2, reading: 4 },
  sections: { /* section headings + shared "view all" label */ },
  linkLabels: { paper: 'Paper', code: 'Code', project: 'Project', github: 'GitHub' },
  thinking: [ /* one sentence per current thread, shown in Now */ ],
},
```

Sections render nothing when their source is empty — an empty collection never leaves a bare
heading behind. Mobile keeps the desktop order and stacks; there is no separate mobile layout.

---

## 6. Navigation

The top-level navigation is six entries, configured in `site.ts`:

```typescript
navbar: {
  items: [
    { label: 'Home', href: '/' },
    { label: 'Writing', href: '/writing/' },
    { label: 'Research', href: '/research/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'Notes', href: '/notes/' },
    { label: 'About', href: '/about/' },
  ],
},
```

Items may also be dropdown groups (`{ label, children: [...] }`, max 2 levels). Search and the
theme toggle live on the right of the bar and are not nav items.

One section remains routed but is deliberately outside the six-item nav: `/reading/` (the reading
shelf). It is reachable from the homepage Now section and from the About block
(`src/components/about/AboutIntro.astro`).

The `announcements` collection and its `/news/`-era config are currently unreferenced: the
homepage Now section replaced the old news list. Whether announcements are renamed to `now` or
dropped is a content decision for the content-replacement phase.

---

## 7. Writing

Copy-paste authoring templates for every content type live in `docs/templates/` (Writing essay in
Chinese and English, technical `layout: distill`, notes, projects, books, research stories, BibTeX
entries, About text). They are schema-valid: copy one into place, rename it, replace the body.

Create `.md` or `.mdx` files in `src/content/posts/`. Files stay **flat** — one directory for all
Writing, no per-category folders:

```text
src/content/posts/
├── cjk-long-form-essay.md
├── mixed-language-essay.md
└── technical-writeup.mdx
```

The category comes from frontmatter, so re-categorising a post never changes its URL
(`/writing/<slug>/` is derived from the file name only).

```yaml
---
title: 'Post Title'
deck: 'Optional subtitle shown under the title'   # optional
date: 2024-06-01
lastmod: 2024-09-01        # optional: shown in the header and JSON-LD dateModified
category: history          # life | research | history | philosophy | society — exactly one
lang: zh-CN                # optional: sets <html lang>; defaults to site.lang
layout: essay              # essay (default) | distill
description: 'Shown in listings and meta tags'
tags: [Tang, political-history]   # multi-valued — the index, where category is the shelf
featured: false            # eligible for the homepage highlight slot
comments: false            # opt this post into Giscus (requires site.giscus.enabled)
series:                    # optional
  name: '读《资治通鉴》'
  order: 1
math: true                 # enable KaTeX rendering
toc: true                  # sidebar table of contents (default: true)
pinned: false              # pin to top of the Writing listing
hidden: false              # hide from listing (accessible via URL)
draft: false               # exclude from listings and search index until published
image: /assets/img/post-thumb.jpg
---

Post body in Markdown/MDX.
```

`category` is required and is validated against the fixed vocabulary in
`src/config/writing.ts` — the same list feeds the category filters and the
`/writing/category/<category>/` archives, so schema and UI cannot drift. Tags, by contrast, are
free-form and multi-valued.

### Article layouts

`layout: essay` renders long-form prose through `src/layouts/Post.astro`.
`layout: distill` renders the technical/academic layout through `src/layouts/Distill.astro`
(authors, citations, wide figures, notebook cells) and is the right choice for research
write-ups and tutorials.

> Note: `@astrojs/mdx` reserves the `layout` frontmatter key for its own layout-component
> feature. The build strips the two Writing layout tokens (`essay`, `distill`) before MDX sees
> them — see `rehypeStripWritingLayout` in `astro.config.mjs`. A genuine MDX layout path still
> works.

### The essay layout (long-form reading)

`layout: essay` is the reading surface: one narrow measure (`--article-width`, 44rem), serif body
text, and nothing between the reader and the text.

| Part | Component | Notes |
| --- | --- | --- |
| Article header | `src/components/writing/ArticleHeader.astro` | category → title → deck → `date · N min · updated` |
| Body | `.article-body` in `_article.css` | serif 18px/1.9 (17px/1.85 below 768px); headings, lists, quotes, figures, tables, code, footnotes |
| Table of contents | `src/components/TOC.astro` | sticky in the left gutter at ≥1200px; hidden on narrow screens |
| Article footer | `src/components/writing/ArticleFooter.astro` | tags → series → previous/next → related writing → share → comments |
| Series | `src/components/writing/SeriesNav.astro` | active when `series.name` matches other posts; ordered by `series.order` |
| Previous / next | `src/components/writing/PostNav.astro` | chronological neighbours across all published Writing |
| Related writing | `src/components/writing/RelatedPosts.astro` | opt in per post with `relatedPosts: true`; ranks by shared tags |

**Footnotes** are GitHub-flavoured Markdown (`[^label]` plus `[^label]: text`) and render at the
end of the article with back-links. Anchor targets carry a `scroll-margin-top` equal to the
navbar height, so tapping a reference — or the ↩ back-link, on a phone — always lands with the
target visible below the fixed header.

**Print / Save as PDF** is handled by `src/styles/_print.css`: chrome, TOC, comments, series,
tags and previous/next are hidden, the measure widens to the page, colours collapse to black on
white, external links print their URL, and headings/figures/code avoid page breaks mid-element.

### Listing options

Control reading-speed estimate and the empty-state message:

```typescript
writing: {
  wordsPerMinute: 200,              // used to calculate estimated reading time
  emptyMessage: 'No posts yet. Check back soon!',
},
```

`/writing/` opens with filter chips — `All` plus the five categories — above a year-grouped
list (year headings link to the year archive). Rows are `date · title · deck · category · N min`
and come from `src/components/writing/PostCard.astro`, which is also used by the category, tag
and year archives, by their paginated pages, and by the homepage. Archives live at
`/writing/category/<category>/`, `/writing/tag/<tag>/`, `/writing/year/<year>/`, with pagination
under `page/<n>/`.

Reading time counts Latin words at `site.writing.wordsPerMinute` and CJK characters at 400
characters per minute, so a Chinese essay is not reported as a one-minute read.

All labels on these surfaces — filter chip, contents, updated, series, related, previous, next,
tags, reading time — come from `site.writing.labels`.

### MDX components available in posts

```mdx
import VideoEmbed from '@components/VideoEmbed.astro';
import AudioPlayer from '@components/AudioPlayer.astro';
import Tabs from '@components/Tabs.astro';

<VideoEmbed src="https://www.youtube.com/watch?v=..." />
<AudioPlayer src="/assets/audio/demo.mp3" />
```

### Per-post CDN widgets

Enable in frontmatter:

| Flag                   | What it loads           |
| ---------------------- | ----------------------- |
| `mermaid: true`        | Mermaid diagrams        |
| `chart_js: true`       | Chart.js                |
| `echarts: true`        | Apache ECharts          |
| `vega: true`           | Vega/Vega-Lite          |
| `plotly: true`         | Plotly.js               |
| `pseudocode: true`     | pseudocode.js           |
| `typograms: true`      | Typograms               |
| `tikzjax: true`        | TikzJax                 |
| `map: true`            | Leaflet maps            |
| `img_comparison: true` | Image comparison slider |
| `code_diff: true`      | Diff2Html               |
| `gallery: true`        | PhotoSwipe gallery      |

---

## 8. Notes

Notes are lighter than Writing — a sentence, a source note, a quick method record. Create
`.md` files in `src/content/notes/`:

```yaml
---
title: 'A Short Note on Reading Slowly'
date: 2026-09-04
deck: 'Optional one-line summary'
lang: en            # optional: sets <html lang>; defaults to site.lang
tags: [reading]
draft: false
lastmod: 2026-09-10 # optional
---
```

They are listed at `/notes/` (grouped by year) and rendered at `/notes/<slug>/`.

---

## 9. Research

`/research/` leads with prose, not a paper list: research identity, then the selected stories,
then the selected publications, then the way out (full list, CV). It is a single narrow column at
the article measure.

```text
Research
  research identity      site.pages.research.intro   (one paragraph per entry)
  Selected research      src/data/research.yml       (cards, links to paper/code/project)
  Selected publications  src/data/papers.bib         (selected = {true}), rows link to /publications/<key>/
  CV                     site.socials.cv_pdf
```

`/publications/` and `/cv/` keep their stable top-level routes — they are not nested under
`/research/`. Page copy and labels live in `site.ts`:

```typescript
pages: {
  research: {
    title: 'Research',
    description: 'Publications, current work, and the CV.',
    intro: ['First paragraph…', 'Second paragraph…'],
    storiesLabel: 'Selected research',
    publicationsLabel: 'Selected publications',
    allPublicationsLabel: 'All publications',
    cvLabel: 'CV',
    cvDescription: 'Education, positions, and a downloadable PDF.',
  },
},
```

### Research stories (`src/data/research.yml`)

Each story needs a `title` and a `summary`; everything else is optional:

```yaml
- title: Recovering structure from sparse measurements
  summary: >-
    Two sentences on what the work is about — the part a paper title cannot carry.
  status: current          # optional grouping label
  order: 1                 # lower first; entries without one sort last
  paper: einstein1905brownian              # BibTeX key → /publications/<key>/
  code: https://github.com/you/repo        # external link
  project: /projects/your-project          # internal link (site base is prepended)
  website: https://example.com
```

A malformed entry is skipped with a warning rather than failing the build, and a `paper` key that
does not exist in `papers.bib` is dropped with a warning — so a typo degrades to a missing link,
not a broken site.

---

## 10. Publications (BibTeX)

`/publications/` is the full list: search, year grouping, abstracts, and copyable BibTeX. It stays
at its stable top-level route and is linked from `/research/` and from the homepage's selected
research block.

Presentation is deliberately quiet — each entry is a citation with a single row of small accent
links, not a bar of bordered buttons and metric badges:

```typescript
publications: {
  badges: {
    altmetric: false,     // third-party badge images + scripts are off by default
    dimensions: false,
    googleScholar: false,
    inspirehep: false,
  },
},
```

Turn an individual badge back on here (or per entry in BibTeX) if the noise is worth it. The
venue abbreviation renders as a hairline tag rather than a filled colour chip.

Edit `src/data/papers.bib`. Standard BibTeX format with extra as-folio fields:

```bibtex
@article{yourkey2024,
  % ── Standard BibTeX fields ──────────────────────────────────────────────
  title    = {Your Paper Title},
  author   = {Your Name and Coauthor Name},
  journal  = {Journal of Example},
  year     = {2024},
  volume   = {42},
  pages    = {1--10},
  doi      = {10.1000/xyz123},

  % ── Display / layout ────────────────────────────────────────────────────
  selected    = {true},               % show on About page under Selected Publications
  abbr        = {J. Ex.},             % short venue badge (e.g. NeurIPS, Nature)
  abstract    = {Your abstract.},
  annotation  = {Short note shown below authors as italic tooltip.},
  additional_info = {Workshop version also presented at ICML.},
  preview     = {paper-thumb.jpg},    % relative to publications.previewDir
  award       = {Best Paper Award},
  award_name  = {Best Paper},         % short badge label (defaults to award text)
  bibtex_show = {true},               % show Bib button (copies clean BibTeX)

  % ── Links ───────────────────────────────────────────────────────────────
  html    = {https://journal.example.com/article},  % landing page
  pdf     = {https://arxiv.org/pdf/...},            % URL or local path (relative to pdfDir)
  arxiv   = {2400.00001},                           % arXiv ID — auto-links to arxiv.org
  hal     = {hal-00000000},                         % HAL ID — auto-links to hal.science
  code    = {https://github.com/you/repo},
  slides  = {/assets/pdf/talk.pdf},
  poster  = {/assets/pdf/poster.pdf},
  supp    = {/assets/pdf/supplemental.pdf},
  video   = {https://www.youtube.com/watch?v=...},
  blog    = {https://example.com/blog-post},
  website = {https://project-page.example.com},

  % ── Citation metric badges (all optional) ───────────────────────────────
  google_scholar_id = {PAPER_ID},   % paper-level Scholar ID (from citation_for_view= in URL)
  altmetric         = {true},       % {true} uses DOI; or supply an explicit Altmetric ID
  dimensions        = {true},       % {true} uses DOI
  inspirehep_id     = {12345},      % InspireHEP literature record ID
}
```

The publication page groups entries by year, newest first. BibTeX is parsed at build time — no runtime dependency.

### Author highlighting and asset paths

The publication list italicises **your name** in author lists. Configure in `site.ts`:

```typescript
publications: {
  /** Last name used to italicise your name in author lists.
   *  Defaults to the last word of site.author.name — usually correct without setting. */
  authorLastName: undefined,   // e.g. 'Einstein' — omit to auto-derive

  /** Max authors shown before "and N more..." link. undefined = always show all. */
  maxAuthorLimit: 3,

  /** Show thumbnail images when `preview` is set in BibTeX. */
  thumbnails: true,

  /** Directory prefix for thumbnail images (value of the `preview` BibTeX field). */
  previewDir: '/assets/img/publication_preview/',

  /** Directory prefix for local PDF files (value of the `pdf` BibTeX field). */
  pdfDir: '/assets/pdf/',

  /** Enable or disable metric badge types globally. */
  badges: {
    altmetric: true,
    dimensions: true,
    googleScholar: true,
    inspirehep: true,
  },

  /** UI labels — override to translate or rename buttons. */
  labels: {
    abstract: 'Abs',
    bibtex: 'Bib',
    supp: 'Supp',
    searchPlaceholder: 'Search publications…',
    noResults: 'No publications match your search.',
  },
},
```

`authorLastName` auto-derives from `site.author.name`, so most users never need to set it explicitly.

### Co-author links

Add co-author profile links to `src/data/coauthors.yml`. Any author whose last name matches a key will get a hyperlink on the publications page:

```yaml
# src/data/coauthors.yml
# Key is the author's last name as it appears in the BibTeX `author` field.
Einstein:
  url: https://en.wikipedia.org/wiki/Albert_Einstein
  scholar: qc6CJjYAAAAJ
  orcid: 0000-0000-0000-0000

Podolsky:
  url: https://en.wikipedia.org/wiki/Boris_Podolsky
```

Supported keys per entry: `url` (profile link), `scholar` (Google Scholar ID), `orcid`.

### Citation counts

Citation counts for Google Scholar badges come from `src/data/citations.yml`, keyed by the `google_scholar_id` BibTeX field:

```yaml
# src/data/citations.yml — auto-generated, do not edit by hand
qyhmnyLat1gC: 14200 # EPR paper
```

**Refreshing counts:**

```bash
yarn citations:update
```

This calls the [OpenAlex API](https://openalex.org) (free, no auth) to fetch current counts for every paper that has both `doi` and `google_scholar_id` set. Results are written back to `citations.yml`.

`citations.yml` is also refreshed automatically before every production build (`prebuild` hook) and by the weekly GitHub Actions workflow (`.github/workflows/update-citations.yml`). The workflow commits the updated file back to the repo if any counts changed.

---

## 11. Projects

Create `.md` files in `src/content/projects/`:

```yaml
---
title: 'Project Name'
description: 'What this project does'
img: /assets/img/projects/my-project.jpg
img_alt: 'Screenshot of the project'
github: username/repo # links to GitHub
github_stars: username/repo # shows live star count
url: https://project-website.com # external URL
importance: 1 # sort order (lower = first)
category: open source # groups cards under this heading
redirect: https://external-url.com # redirect instead of showing project page
related_publications: [key1, key2] # cite from papers.bib
giscus_comments: false
---
Project description content (Markdown).
```

Add images to `public/assets/img/projects/`.

`github_stars` is accepted in frontmatter but no longer used: the Projects page does not call the
GitHub API, and cards show a plain GitHub link instead of a live count.

### Layout

`/projects/` groups cards by the `category` frontmatter field — one hairline label per group,
two cards per row on desktop, one on mobile. Projects without a category render first, above the
groups. Each card is a single link (cover, title, description, GitHub), so there is no
click-handling JavaScript and no nested interactive elements.

`/projects/<slug>/` is the story layout: category eyebrow, serif title, summary deck, link row
(GitHub / website), cover image, the story itself at the article measure with long-form
typography, then `related_publications` resolved from `papers.bib` as a quiet publication list.
Add `giscus_comments: true` to a project to enable its comment thread.

Page copy and the related-publications heading live in `site.ts`:

```typescript
pages: {
  projects: {
    title: 'Projects',
    description: 'Tools, pipelines, and open-source work — what each one is for, not just where it lives.',
    emptyMessage: 'No projects yet.',
    storyPublicationsLabel: 'Related publications',
  },
},
```

---

## 12. CV

The CV page supports two formats — switch with `site.cv.format`.

### RenderCV format (`src/data/cv.yml`)

```yaml
cv:
  name: Your Name
  label: Professor of Physics
  email: you@example.com

  sections:
    education:
      - institution: MIT
        area: Physics
        studyType: PhD
        startDate: '2010-09-01'
        endDate: '2015-06-01'
    experience:
      - company: Your University
        position: Professor
        startDate: '2015-09-01'
        endDate: 'present'
        highlights:
          - Teaching and research
```

### JSONResume format (`src/data/resume.json`)

Standard [JSONResume](https://jsonresume.org/) schema.

### CV PDF

Place your CV PDF in `public/assets/pdf/` and set:

```typescript
cv: {
  pdfPath: '/assets/pdf/your-cv.pdf',
}
```

---

## 13. Reading

Create `.md` files in `src/content/books/`:

```yaml
---
title: 'Book Title'
author: Author Name
isbn: '9780000000000' # for Open Library cover lookup
olid: 'OL00000000M' # Open Library ID (alternative to ISBN)
cover: /assets/img/book_covers/mybook.jpg # or use ISBN/OLID
status: finished # reading | finished | queued | paused | abandoned | interested | reread
stars: 5 # 1–5
started: 2024-01-01
finished: 2024-03-15
released: 1984 # original publication year
categories: science fiction
buy_link: https://bookshop.org/...
goodreads_review: '123456789'
importance: 1 # sort order within the same year
---
Optional personal notes about the book.
```

Books are grouped by year read (most recent first) and rendered at `/reading/`
(`src/pages/reading.astro`). Books without dates go in a "To Read" section.

---

## 14. About

`/about/` is narrative first (spec §13): name and position, a short portrait, the written
introduction from `src/data/about.mdx`, then the labelled link list. No section grid, no timeline.

```typescript
pages: {
  about: {
    title: 'About',                                   // document title
    description: 'What I work on, how I work, and where else to find me.',
    linksLabel: 'Elsewhere',                          // heading above the link list
  },
},
```

The link list is generated from `site.socials` (CV, email, Scholar, ORCID, InspireHEP, GitHub,
GitLab, Mastodon, Bluesky, RSS) plus the reading shelf, and omits anything unconfigured. The same
helper (`src/utils/social-links.ts`) builds the footer, so labels and order stay identical.

---

## 15. Announcements

Create `.md` files in `src/content/announcements/`:

```yaml
---
date: 2024-06-01
pinned: false
---
Announcement text here. HTML and Markdown are supported.
[Link text](https://example.com) works too.
```

Announcements appear on the homepage (if `site.announcements.enabled: true`). There is no
standalone news route.

---

## 16. Dark mode

Dark mode is enabled by default (`site.features.darkmode: true`). The initial theme follows the OS preference.

To default to a specific theme:

```typescript
theme: {
  default: 'light',   // 'light' | 'dark' | 'system'
},
```

Users can always toggle with the sun/moon button in the navbar.

### Theme color

The built-in palette is warm paper in light mode and restrained ink in dark mode, with a single
teal accent. Override the accent (used only for links, active navigation, small category
indicators, selected states, and subtle hover) in `site.ts`:

```typescript
theme: {
  default: 'system',
  color: {
    light: '#0f766e',  // accent color in light mode (any CSS color string)
    dark: '#5eead4',   // accent color in dark mode
  },
},
```

Set either value to `'auto'` to keep the built-in accent for that mode. `hoverLight` / `hoverDark`
override the hover shade only.

**Preset accents:**

| Name            | `light`   | `dark`    |
| --------------- | --------- | --------- |
| Teal (default)  | `#0f766e` | `#5eead4` |
| Blue            | `#0076df` | `#68c0d9` |
| Red             | `#ff3636` | `#f29105` |
| Green           | `#009f06` | `#b7d12a` |
| Orange          | `#f29105` | `#efcc00` |

Do not use the accent for large background areas — see §24 for the token layer that encodes this.

---

## 17. Comments (Giscus / Disqus)

### Giscus (GitHub Discussions — recommended)

1. Go to [giscus.app](https://giscus.app) and follow the setup instructions
2. Copy the values into `site.ts`:

```typescript
giscus: {
  enabled: true,
  repo: 'username/repo',
  repoId: 'R_...',
  category: 'Comments',
  categoryId: 'DIC_...',
  mapping: 'title',
  strict: true,
  reactionsEnabled: true,
  inputPosition: 'bottom',
  darkTheme: 'dark',
  lightTheme: 'light',
  lang: 'en',
},
```

Giscus is opt-in per entry: set `comments: true` in post frontmatter (the essay and technical
layouts both honour it), and `giscus_comments: true` on a project. Enable the global switch with
`site.giscus.enabled`.

Recommended defaults (spec §27): **Writing and Projects on**; About, Publications and Notes off.
The comments script only loads at the bottom of the page, and with `site.giscus.lazyLoad` the
giscus.app bundle is not requested until the reader clicks.

### Disqus

Set your Disqus shortname in `site.ts` (leave empty to disable):

```typescript
comments: {
  disqusShortname: 'your-disqus-shortname',
},
```

Find your shortname in your Disqus admin dashboard → Settings → General → Shortname. Disqus and Giscus can coexist — both will appear on posts if both are configured.

---

## 18. Analytics

Set any analytics provider in `site.ts` (leave others as empty string `''`):

```typescript
analytics: {
  ga4: 'G-XXXXXXXXXX',          // Google Analytics 4
  cronitor: 'YOUR_SITE_ID',     // Cronitor RUM
  pirsch: 'YOUR_CODE',          // Pirsch.io
  openpanel: 'YOUR_CLIENT_ID',  // OpenPanel
  googleVerification: '',       // Google Search Console
  bingVerification: '',         // Bing Webmaster
},
```

All analytics scripts are loaded via Partytown (web worker) to avoid blocking the main thread. Only non-empty strings are injected.

---

## 19. Cookie consent

Enable GDPR-compliant cookie consent:

```typescript
features: {
  cookieConsent: true,
},
```

The dialog uses [vanilla-cookieconsent](https://github.com/orestbida/cookieconsent) loaded from CDN. Users must accept before analytics scripts run.

---

## 20. Search

Search is enabled by default: [Pagefind](https://pagefind.app) builds the full-text index at
`yarn build` time, and [ninja-keys](https://github.com/ssleptsov/ninja-keys) provides the ⌘K
palette.

```typescript
features: {
  search: false,   // hide the navbar trigger and the palette
},
```

### What is indexed

- **Writing** (essay + technical posts), **Notes**, **Projects**, **Publications** — every page
  with a `<main>` element, which `Base.astro` marks with `data-pagefind-body`.
- **Excluded**: drafts, hidden posts, `noindex` pages (404), the internal token style guide, and
  the external-redirect stubs. These set `data-pagefind-ignore` on `<body>`, which is Pagefind's
  page-level switch — `data-pagefind-body` on `<main>` alone is not enough.

### Title index (works for every language)

The palette ships a small local index of Writing / Notes / Project / Publication **titles**,
tags, categories and authors, embedded in the page markup. It answers while Pagefind is still
loading, filters instantly for short queries, and works in `yarn dev` where no Pagefind index
exists.

### Known limitation: short CJK full-text queries

Pagefind cannot segment Chinese without a dictionary, so the `zh-cn` index only matches longer
character runs. In practice a 2–4 character query such as `漕运` finds nothing through Pagefind.
The local title index covers that case for titles, tags and categories; searching within the
*body* of a Chinese essay is not supported by Pagefind 1.5 and is a known V1 limitation (see the
P06 report). Options if it matters later: a custom CJK tokenizer/field, or an external search
service.

### Performance

The palette is imported on first open, not with the page, and Pagefind's index is fetched on the
first query. A page that never searches therefore ships no search JavaScript. The publications
page hydrates its React filter with `client:idle` (after load, off the critical path).

---

## 21. Deployment base path

**User/org pages** (`username.github.io`):

```dotenv
ASTRO_SITE=https://username.github.io
ASTRO_BASE=
```

**Project pages** (`username.github.io/repo-name`):

```dotenv
ASTRO_SITE=https://username.github.io
ASTRO_BASE=/repo-name
```

`ASTRO_SITE` should not include the repo path or a trailing slash.

---

## 22. Enabling / disabling features

All feature flags live in the `features` block of `site.ts`:

```typescript
features: {
  darkmode: true,       // dark/light toggle in navbar
  search: true,         // ⌘K search
  progressBar: true,    // reading progress bar on posts
  backToTop: true,      // floating back-to-top button
  masonry: true,        // auto masonry layout for projects
  mediumZoom: true,     // click-to-zoom on images
  cookieConsent: false, // GDPR cookie dialog
  videoEmbedding: false,// embed video links in bib entries
},
```

---

## 23. Custom styles

All theming is done through CSS custom properties. The token layer is described in §24; the
semantic tokens (`--bg`, `--surface`, `--text`, `--text-muted`, `--border`, `--accent`, …) live in
`src/styles/_colors.css`:

```css
:root {
  --accent: #0f766e;        /* teal accent */
  --bg: #f7f6f2;            /* warm paper */
  --surface: #ffffff;
  --text: #202124;
  /* ... see _colors.css for the full list */
}

[data-theme='dark'] {
  --bg: #111315;
  --surface: #181b1e;
  --accent: #5eead4;
}
```

Components read the legacy aliases (`--global-*`) that map onto these tokens, so overriding either
layer works site-wide. The easiest way to change the accent color is via `site.ts` (§15 — Theme
color); for anything else, edit `src/styles/_colors.css`.

---

## 24. Footer position

The footer itself is concise by design: the copyright line plus a link row (RSS, GitHub, Scholar,
ORCID, email, CV) generated from `site.socials` — entries that are not configured are omitted.
`site.footer.text` appends optional HTML after the copyright; `site.footer.lastUpdated` and
`site.footer.impressum` add the extra rows.

Control where and whether the footer appears with `site.footer.position`:

```typescript
footer: {
  text: 'Powered by as-folio.',
  lastUpdated: false,
  impressum: undefined,
  position: 'sticky',   // 'sticky' | 'normal' | 'hidden'
},
```

| Value      | Behaviour                                                                                 |
| ---------- | ----------------------------------------------------------------------------------------- |
| `'sticky'` | Footer is always visible at the bottom of the viewport (default, matches al-folio)        |
| `'normal'` | Footer sits at the natural bottom of the page content — only visible after scrolling down |
| `'hidden'` | Footer is not rendered at all                                                             |

When `'sticky'`, the body automatically gains `padding-bottom` to prevent page content from being obscured by the footer. The back-to-top button is also repositioned to sit above it.

---

## 25. Design tokens

The visual system is a token layer, not per-component styling. Tokens are CSS custom properties;
components consume variables, never literal values.

| File | Owns |
| --- | --- |
| `src/styles/_colors.css` | Primitive palette, semantic colors (`--bg`, `--surface`, `--surface-muted`, `--code-bg`, `--text`, `--text-muted`, `--border`, `--accent`, `--accent-hover`, `--accent-soft`, `--on-accent`), callout colors, the legacy `--global-*` aliases, layout constants (`--container-width`, `--navbar-height`) |
| `src/styles/_typography.css` | Font stacks (`--font-sans`, `--font-serif`, `--font-condensed`, `--font-mono`), type scale (`--text-h1…--text-xs`), leading, tracking, and the base element styles |
| `src/styles/_article.css` | Long-form reading tokens (`--article-width`, `--article-font-size`, `--article-line-height`, `--article-para-gap`) applied to article bodies |
| `src/styles/_motion.css` | Durations (`--motion-page`, `--motion-card`, `--motion-fast`), easing (`--ease-standard`), View Transition timing, and the `prefers-reduced-motion` kill-switch |
| `src/styles/_print.css` | Print / Save-as-PDF rules for the article surface |
| `src/styles/global.css` | Structural tokens (`--space-*`, `--radius-*`, `--border-width-*`), self-hosted `@font-face` rules, and the existing component/utility classes |

### Theme surfaces

| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#f7f6f2` (warm paper) | `#111315` |
| `--surface` | `#ffffff` | `#181b1e` |
| `--surface-muted` | `#f1efe9` | `#1e2226` |
| `--text` | `#202124` | `#eceae4` |
| `--text-muted` | `#697078` | `#a7adb3` |
| `--border` | `#dcddd8` | `#30353a` |
| `--accent` | `#0f766e` | `#5eead4` |
| `--accent-soft` | `#ddedea` | `#163b38` |

Contrast is WCAG AA or better for every text/surface pair in both themes (light: body text 14.9:1,
muted text 4.6:1, accent on background 5.1:1; dark: all above 8:1).

### Typography

- **UI / navigation** — system sans stack (`Inter, ui-sans-serif, system-ui, …`), so Chinese UI text
  uses the platform's UI face (`PingFang SC` / `Microsoft YaHei`).
- **Long-form body** — `"Source Serif 4", "Source Han Serif SC", "Noto Serif CJK SC", "Songti SC",
  "STSong", serif`. V1 ships **no webfont**: Latin falls back to the platform serif and Chinese to
  the system Songti faces (spec §17 performance policy). Adding `@fontsource/source-serif-4` later
  is a one-line dependency plus a single `@font-face` block; no other token changes.
- **Article measure** — `--article-width: 44rem` (roughly 35–45 Chinese characters per line),
  `18px / 1.9` on desktop and `17px / 1.85` below 768px.
- **Monospace** — `Source Code Pro` 400 is the only self-hosted file (dates, years, code). The
  old `Roboto Condensed` face was removed in the P06 pass: it was used by two headings, which now
  use the UI sans, saving ~21 KB on every article page.

### Motion

Only View Transitions and CSS transitions are allowed: page fade `--motion-page` (180ms), card hover
`--motion-card` (150ms), micro-interactions `--motion-fast` (120ms), single easing curve
`--ease-standard`. Hover displacement must not exceed 2px. `prefers-reduced-motion: reduce`
collapses the duration tokens and disables transitions, animations, smooth scrolling, and View
Transition animations.

### Token style guide

`/styleguide/` renders every token with its resolved value in both themes. It is internal only:
`noindex`, excluded from the Pagefind index (`data-pagefind-ignore`), absent from the sitemap, and
linked from nowhere in the site. It is the fastest way to sanity-check a token change before
touching a page.
