/**
 * as-folio site configuration
 *
 * This file replaces _config.yml from al-folio.
 * Update the values below to personalize your site.
 * All configuration is fully typed — your editor will catch mistakes.
 */

// ─── Navigation types (exported for use in Navbar.astro / SearchTrigger) ────

/** A simple navigation link. */
export type NavLeaf = { label: string; href: string };

/**
 * A dropdown group. `label` is the trigger text; `children` are the menu items.
 * Maximum supported depth is 2 levels (group → item). Do not nest further.
 */
export type NavDropdown = { label: string; children: NavLeaf[] };

/** A top-level nav entry — either a plain link or a dropdown group. */
export type NavItem = NavLeaf | NavDropdown;

export const site = {
  // ─── Derived deployment values ────────────────────────────────────────────

  /** Site origin from Astro's resolved `site` option. */
  url: import.meta.env.SITE.replace(/\/$/, ''),

  /** Base path from Astro's resolved `base` option. */
  base: import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL.replace(/\/$/, ''),

  // ─── Identity ──────────────────────────────────────────────────────────────

  /** Site title. Shown in the browser tab and navbar. */
  title: 'Albert Einstein',

  /** Site description. Used in meta tags. */
  description: 'A simple, clean, and responsive Astro template for academics. Powered by as-folio.',

  /** Language code for the site. */
  lang: 'en',

  // ─── Author ────────────────────────────────────────────────────────────────

  author: {
    /** Full name shown in navbar, about page heading, and footer. */
    name: 'Albert Einstein',

    /** Short email address (used in social links). */
    email: 'einstein@example.com',

    /** Path to profile photo. Place image in public/assets/img/. */
    avatar: '/assets/img/prof_pic.jpg',

    /**
     * Subtitle below your name on the about page.
     * HTML is supported.
     */
    subtitle: `Theoretical Physicist
      &nbsp;·&nbsp;
      <a href="https://en.wikipedia.org/wiki/Institute_for_Advanced_Study">Institute for Advanced Study</a>,
      Princeton`,

    /**
     * Address block below profile photo.
     * HTML is supported.
     */
    moreInfo: `<p>Institute for Advanced Study</p>
      <p>Einstein Drive</p>
      <p>Princeton, NJ 08540</p>`,
  },

  // ─── Social links ──────────────────────────────────────────────────────────
  //
  // Supported platforms (set to undefined to hide):
  //   email, x_username, linkedin_username, github_username, gitlab_username,
  //   scholar_userid, orcid_id, inspire_id, researchgate_username,
  //   arxiv_id, youtube_id, instagram_username, mastodon_url,
  //   bluesky_handle, medium_username, cv_pdf, rss_icon

  socials: {
    email: 'einstein@example.com',
    x_username: undefined as string | undefined,
    linkedin_username: undefined as string | undefined,
    github_username: undefined as string | undefined,
    gitlab_username: undefined as string | undefined,
    /** Google Scholar user ID — the part after user= in your Scholar URL */
    scholar_userid: 'qc6CJjYAAAAJ',
    orcid_id: undefined as string | undefined,
    /** Inspire HEP author ID */
    inspire_id: '1010907',
    researchgate_username: undefined as string | undefined,
    arxiv_id: undefined as string | undefined,
    youtube_id: undefined as string | undefined,
    instagram_username: undefined as string | undefined,
    mastodon_url: undefined as string | undefined,
    bluesky_handle: undefined as string | undefined,
    medium_username: undefined as string | undefined,
    /** Path to CV PDF in public/assets/pdf/ */
    cv_pdf: '/assets/pdf/example_pdf.pdf',
    /** Show RSS icon in social links */
    rss_icon: true,
  },

  // ─── Navigation ────────────────────────────────────────────────────────────

  navbar: {
    /** Fix navbar to top of viewport. */
    fixed: true,
    /** Show social icons in navbar (about page only). */
    socialIcons: false,
    /**
     * Top-level navigation items.
     * Use `{ label, href }` for a plain link.
     * Use `{ label, children: [...] }` for a dropdown group (max 2 levels).
     *
     * `href` values are relative to the site root (base is prepended automatically).
     */
    items: [
      { label: 'Home', href: '/' },
      { label: 'Writing', href: '/writing/' },
      { label: 'Research', href: '/research/' },
      { label: 'Projects', href: '/projects/' },
      { label: 'Notes', href: '/notes/' },
      { label: 'About', href: '/about/' },
    ] as NavItem[],
  },

  // ─── Footer ────────────────────────────────────────────────────────────────

  footer: {
    /**
     * Text shown in footer, after the copyright line. HTML is supported.
     * Leave empty string for a concise footer (© YEAR NAME · RSS · GitHub · Scholar).
     */
    text: '' as string,
    /** Show "Last updated" timestamp in footer. */
    lastUpdated: false,
    /** Path to impressum/legal page (EU GDPR). Leave undefined to hide. */
    impressum: undefined as string | undefined,
    /**
     * Footer display mode:
     * 'sticky'  — always visible at the bottom of the viewport (al-folio default)
     * 'normal'  — sits at the natural bottom of page content (only visible when scrolled down)
     * 'hidden'  — footer is not rendered at all
     */
    position: 'sticky' as 'sticky' | 'normal' | 'hidden',
  },

  // ─── CV page ───────────────────────────────────────────────────────────────

  cv: {
    /**
     * Which CV data format to render.
     * 'rendercv' → reads src/data/cv.yml (RenderCV YAML format)
     * 'jsonresume' → reads src/data/resume.json (JSONResume format)
     */
    format: 'rendercv' as 'rendercv' | 'jsonresume',
    /** Path to CV PDF for the download button in public/assets/pdf/. */
    pdfPath: '/assets/pdf/example_pdf.pdf',
  },

  // ─── Writing ───────────────────────────────────────────────────────────────

  writing: {
    /** Name shown in the Writing page heading. */
    name: 'Writing',
    description:
      'Long-form essays, research notes, reading reflections, and occasional notes on life.',
    /** Number of posts per page. */
    postsPerPage: 5,
    /**
     * Tags shown as badges on the Writing listing page header.
     * Users can click them to filter posts by tag. Categories are not configured
     * here — they are the fixed vocabulary in `src/config/writing.ts`.
     */
    displayTags: ['formatting', 'images', 'links', 'math', 'code', 'blockquotes'],
    /**
     * External post sources (fetched at build time).
     * Each entry is either an RSS feed URL or a list of individual post objects.
     */
    externalSources: [] as Array<{
      name: string;
      rssUrl?: string;
      posts?: Array<{ url: string; publishedDate: string }>;
      /** Category applied to every post from this source. */
      category?: string;
      tags?: string[];
    }>,
    /** Average reading speed (words per minute) used for reading-time estimates. */
    wordsPerMinute: 200 as number,
    /** Message shown on the Writing listing page when no posts exist. */
    emptyMessage: 'No posts yet. Check back soon!',

    /**
     * Labels for the Writing surfaces — listing filters, article header, article footer,
     * and the table of contents. All are user-visible, so they live here rather than in
     * components.
     */
    labels: {
      /** Filter chip for the unfiltered Writing list. */
      all: 'All',
      /** Sidebar table-of-contents heading. */
      tableOfContents: 'Contents',
      /** Prefix before `lastmod` in an article header. */
      updated: 'Updated',
      /** Prefix before the series name in the series navigation. */
      series: 'Series',
      /** Heading above the related-writing list. */
      related: 'Related writing',
      /** Label for the link to the older post. */
      previous: 'Previous',
      /** Label for the link to the newer post. */
      next: 'Next',
      /** Heading above the tag list at the end of an article. */
      tags: 'Tags',
      /** Unit shown after the reading-time estimate, e.g. `12 min read`. */
      readingTime: 'min read',
    },
  },

  // ─── Homepage ─────────────────────────────────────────────────────────────
  //
  // All homepage copy lives here: the hero, the identity grid, section headings, link
  // labels, and the "now" lines. The homepage renders content collections and BibTeX
  // entries, but never embeds a user-visible string of its own.

  home: {
    /** Hero taglines — one short line each, rendered as a stacked block under the name. */
    taglines: [
      'Computational biology · Spatial omics · AI-assisted research',
      'History · Philosophy · Political Economy',
    ],
    /** One sentence under the taglines. Not a corporate slogan. */
    tagline: 'Science, tools, histories, and notes from an unfinished education.',
    /** Hero calls to action — keep to two or three. */
    cta: [
      { label: 'Research', href: '/research/' },
      { label: 'Writing', href: '/writing/' },
      { label: 'Projects', href: '/projects/' },
    ] as NavLeaf[],
    /** Show the profile photo in the hero. Off by default: the hero stays textual and quiet. */
    showPhoto: false,

    /** The three identities, in display order. */
    identities: [
      {
        label: 'Scientist',
        items: ['spatial omics', 'bioinformatics', 'computational biology'],
      },
      {
        label: 'Builder',
        items: ['AI-assisted workflows', 'research tooling', 'open source'],
      },
      {
        label: 'Reader & Writer',
        items: ['history', 'philosophy', 'political economy'],
      },
    ],

    /** How many entries each homepage list shows. */
    limits: {
      /** Latest Writing entries. */
      writing: 3,
      /** Selected research entries (from `selected = {true}` in papers.bib). */
      research: 4,
      /** Selected projects. */
      projects: 2,
      /** Books currently being read. */
      reading: 4,
    },

    /** Section headings and shared labels used across the homepage sections. */
    sections: {
      /** Heading above the identity grid. */
      identities: 'Three identities',
      /** Heading above the latest writing list. */
      writing: 'Latest writing',
      /** Heading above the selected research list. */
      research: 'Selected research',
      /** Heading above the selected projects grid. */
      projects: 'Selected projects',
      /** Heading above the now / reading block. */
      now: 'Now',
      /** Shared "view all" link label. */
      viewAll: 'View all',
      /** Label preceding the current threads of thought. */
      thinking: 'Currently thinking about',
      /** Label preceding the books currently being read. */
      reading: 'Reading',
    },

    /** Current threads of thought — one sentence each, shown in the Now section. */
    thinking: [
      'How institutions actually move information, and where the record goes quiet.',
      'Whether a paper is the right unit for a research programme.',
    ],
  },

  // ─── Announcements ────────────────────────────────────────────────────────
  //
  // The `announcements` collection remains available, but no longer renders on the homepage
  // (the Now section replaced it). Its fate — rename to `now`, or drop it — is a P07 content
  // decision; see docs/IMPLEMENTATION_PLAN.md.

  announcements: {
    /** Show the announcements section on the homepage. */
    enabled: true,
    /** Enable vertical scroll if more than 3 items. */
    scrollable: true,
    /** Max news items to show (undefined = show all). */
    limit: 5 as number | undefined,
  },

  // ─── Features ─────────────────────────────────────────────────────────────

  features: {
    /** Enable dark/light mode toggle in navbar. */
    darkmode: true,
    /** Enable ⌘K search. */
    search: true,
    /** Enable reading progress bar on blog posts. */
    progressBar: true,
    /** Show back-to-top button. */
    backToTop: true,
    /** Enable automatic masonry layout for project cards. */
    masonry: true,
    /** Enable click-to-zoom on images (medium-zoom). */
    mediumZoom: true,
    /** Show styled CSS tooltips on hover for project card icons and publication annotations.
     *  When false, the browser's native title-attribute tooltip is used instead. */
    tooltips: false,
    /** Enable GDPR-compliant cookie consent dialog. */
    cookieConsent: false,
    /**
     * Enable video embedding for BibTeX entries.
     * If false, video links open in a new tab instead.
     */
    videoEmbedding: false,
    /**
     * Enable Astro View Transitions for smooth page-to-page animations.
     * Disable if you prefer full page reloads (e.g. for accessibility reasons).
     */
    viewTransitions: true,
    /** Show social sharing links (X, LinkedIn, Facebook, email) at the bottom of blog posts. */
    socialShare: true,
  },

  // ─── Giscus comments ──────────────────────────────────────────────────────
  // Follow setup at https://giscus.app/ then fill in the values below.

  giscus: {
    /** Set to true once you've configured the fields below. */
    enabled: false,
    /**
     * When true, Giscus is hidden behind a "Load comments" button — the
     * giscus.app script is only fetched after the user opts in.
     * Recommended for GDPR compliance (giscus sets third-party cookies).
     * Default: true.
     */
    lazyLoad: true,
    repo: '' as `${string}/${string}`,
    repoId: '',
    category: 'Comments',
    categoryId: '',
    /** How to map discussions to pages. */
    mapping: 'title' as 'pathname' | 'url' | 'title' | 'og:title',
    strict: true,
    reactionsEnabled: true,
    inputPosition: 'bottom' as 'top' | 'bottom',
    darkTheme: 'dark',
    lightTheme: 'light',
    lang: 'en',
  },

  // ─── Analytics ────────────────────────────────────────────────────────────

  analytics: {
    /** Google Analytics 4 measurement ID (format: G-XXXXXXXXXX). */
    ga4: '' as string,
    /** Cronitor RUM analytics site ID. */
    cronitor: '' as string,
    /** Pirsch analytics site ID. */
    pirsch: '' as string,
    /** OpenPanel analytics client ID. */
    openpanel: '' as string,
    /** Google Search Console verification ID. */
    googleVerification: '' as string,
    /** Bing Webmaster verification ID. */
    bingVerification: '' as string,
  },

  // ─── Open Graph ───────────────────────────────────────────────────────────

  og: {
    /** Include Open Graph meta tags. */
    enabled: true,
    /** Default OG image path (in public/). */
    image: '' as string,
    /** `og:locale` — `language_TERRITORY`, e.g. `en_US` or `zh_CN`. */
    locale: 'en_US' as string,
  },

  // ─── Publications ─────────────────────────────────────────────────────────

  publications: {
    /**
     * Third-party metric badges (Altmetric, Dimensions, Google Scholar, InspireHEP).
     *
     * Off by default: they load remote images and inject third-party scripts, and a list of
     * coloured badges reads as a dashboard rather than a bibliography. The site shows the
     * Scholar citation count as plain text instead. Turn an individual badge back on here if
     * the noise is worth it; individual entries can also opt in from BibTeX.
     */
    badges: {
      altmetric: false,
      dimensions: false,
      googleScholar: false,
      inspirehep: false,
    },
    /**
     * Max number of authors shown before "and N more..." link.
     * Set to undefined to always show all authors.
     */
    maxAuthorLimit: 3 as number | undefined,
    /** Enable thumbnail images for publications (if `preview` set in BibTeX). */
    thumbnails: true,
    /**
     * Last name used to italicise your name in publication author lists.
     * Defaults to the last word of `site.author.name` when not set.
     * Override explicitly if your publications use a different name form.
     */
    authorLastName: undefined as string | undefined,
    /** Path prefix (relative to public/) for publication preview images. */
    previewDir: '/assets/img/publication_preview/',
    /** Path prefix (relative to public/) for publication PDFs and supplements. */
    pdfDir: '/assets/pdf/',
    /** UI labels — override for non-English sites. */
    labels: {
      abstract: 'Abs',
      bibtex: 'Bib',
      supp: 'Supp',
      searchPlaceholder: 'Search publications\u2026',
      noResults: 'No publications match your search.',
    },
  },

  // ─── Comments ─────────────────────────────────────────────────────────────

  comments: {
    /**
     * Disqus shortname — the subdomain part of YOUR-SHORTNAME.disqus.com.
     * Required when a post sets `disqus: true` in frontmatter.
     * Leave empty string if not using Disqus.
     */
    disqusShortname: '' as string,
  },

  // ─── Shared labels ────────────────────────────────────────────────────────

  /**
   * Link and section labels used on more than one surface (homepage, Research, Projects,
   * About, article footers). Kept here so the same concept never gets two spellings.
   */
  labels: {
    /** Label for a link to a paper (PDF/DOI/arXiv/landing page). */
    paper: 'Paper',
    /** Label for a link to source code. */
    code: 'Code',
    /** Label for a link to a project page. */
    project: 'Project',
    /** Label for a link to a GitHub repository or profile. */
    github: 'GitHub',
    /** Label for a link to a website. */
    website: 'Website',
    /** Heading above a list of related publications. */
    references: 'References',
    /** Suffix marking an external link, rendered after the label. */
    external: '↗',
  },

  // ─── Page copy ────────────────────────────────────────────────────────────
  //
  // User-visible page titles, descriptions, entry labels, and empty states live here so no
  // page component embeds them. Pages read these values and render nothing else of their own.

  pages: {
    projects: {
      /** Heading and document title of the Projects page. */
      title: 'Projects',
      /** Description shown below the Projects heading. */
      description:
        'Tools, pipelines, and open-source work — what each one is for, not just where it lives.',
      /** Shown when no projects are published. */
      emptyMessage: 'No projects yet.',
      /** Heading above the related publications on a project page. */
      storyPublicationsLabel: 'Related publications',
    },
    publications: {
      /** Heading and document title of the Publications page. */
      title: 'Publications',
      /** Description shown below the Publications heading. */
      description: 'The full list, newest first — with abstracts, links, and copyable BibTeX.',
      /** Label of the link back to the research narrative. */
      researchLabel: 'Research',
    },
    writing: {
      /** Description shown below the "writing" heading on the Writing page. */
      description:
        'Long-form essays, research notes, reading reflections, and occasional notes on life.',
    },
    notes: {
      /** Heading and document title of the Notes page. */
      title: 'Notes',
      /** Description shown below the Notes heading. */
      description: 'Shorter scraps — reading notes, source notes, and half-formed thoughts.',
      /** Shown when the Notes collection has no published entries. */
      emptyMessage: 'No notes yet.',
      /** Label preceding `lastmod` in a note's header. */
      updatedLabel: 'Updated',
    },
    research: {
      /** Heading and document title of the Research page. */
      title: 'Research',
      /** One-line description under the heading. */
      description: 'Publications, current work, and the CV.',
      /**
       * Research identity — one paragraph per entry, rendered as the page's opening narrative.
       * This is the part readers should finish before they reach any paper title.
       */
      intro: [
        'I work on computational biology: how living systems organise themselves across scales, and what it takes to read that organisation out of messy measurements. Most of my time goes into methods that other people can reuse, and into the unglamorous work of knowing when a result is real.',
        'The same question keeps surfacing in different clothing — how much structure can be recovered from limited evidence — which is why the work below sits somewhere between statistics, software, and the biology that motivated it.',
      ],
      /** Heading above the research stories. */
      storiesLabel: 'Selected research',
      /** Heading above the selected publications. */
      publicationsLabel: 'Selected publications',
      /** Link label for the full publication list. */
      allPublicationsLabel: 'All publications',
      /** Link label for the CV page (the internal renderer at /cv/). */
      cvLabel: 'CV',
      /** Link label for the downloadable CV PDF, shown next to the CV page link when configured. */
      cvPdfLabel: 'PDF',
      /** One-line explanation next to the CV link. */
      cvDescription: 'Education, positions, and a downloadable PDF.',
    },
    about: {
      /** Document title and heading of the About page. */
      title: 'About',
      /** Heading above the academic and social links. */
      linksLabel: 'Elsewhere',
      /** One-line description under the heading. */
      description: 'What I work on, how I work, and where else to find me.',
    },
    reading: {
      /** Document title of the Reading page. */
      title: 'Reading',
      /** Description used as the Reading page meta description. */
      description: 'Books I am reading, have read, or intend to read.',
      /** Link label used wherever the reading shelf is referenced (e.g. the shared intro block). */
      linkLabel: 'Reading shelf',
      /** Shown when no books are listed. */
      emptyMessage: 'No books yet.',
    },
  },

  // ─── Theme defaults ───────────────────────────────────────────────────────

  theme: {
    /**
     * Default color theme.
     * 'system' follows OS preference.
     */
    default: 'system' as 'light' | 'dark' | 'system',

    /**
     * Primary accent color used for links, active nav items, badges, and highlights.
     * Accepts any CSS color string (hex, hsl, rgb, etc.).
     * Set to 'auto' to use the built-in accent (teal — see `src/styles/_colors.css`).
     *
     * Only these roles may use the accent: links, active navigation, small category
     * indicators, selected states, and subtle hover. Never large background areas.
     *
     * Example presets:
     *   Teal (default):   { light: '#0f766e', dark: '#5eead4' }
     *   Blue:             { light: '#0076df', dark: '#68c0d9' }
     *   Red:              { light: '#ff3636', dark: '#f29105' }
     *   Green:            { light: '#009f06', dark: '#b7d12a' }
     *   Orange:           { light: '#f29105', dark: '#efcc00' }
     *   Custom hover:     { light: '#0f766e', dark: '#5eead4', hoverLight: '#0b5a54', hoverDark: '#8cf3e2' }
     */
    color: {
      light: 'auto' as string,
      dark: 'auto' as string,
      hoverLight: 'auto' as string,
      hoverDark: 'auto' as string,
    },
  },
} as const;

export type SiteConfig = typeof site;

/** Publication studio features and localized reader interface. */
export { labels as pressLabels } from '../press/labels';
export const publishing = {
  bilingual: true,
  academicNotes: true,
  series: true,
  search: true,
} as const;
