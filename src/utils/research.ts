/**
 * Research stories.
 *
 * The Research page is not a paper list: each story is a short statement of what the work is
 * about, with links to the artefact that backs it (a BibTeX entry, a repository, a project page).
 * Entries live in `src/data/research.yml`; this module is the only place that reads them, so the
 * page and the card component can stay dumb.
 */

import yaml from 'js-yaml';

/** Link kinds a story can carry; each maps to a shared label in `site.labels`. */
export const RESEARCH_LINK_KINDS = ['paper', 'code', 'project', 'website'] as const;

export type ResearchLinkKind = (typeof RESEARCH_LINK_KINDS)[number];

export interface ResearchStory {
  title: string;
  summary: string;
  /** Optional grouping label, e.g. `current` or `past`. */
  status?: string;
  /** Sort order, lower first. Entries without one sort last. */
  order: number;
  /**
   * Raw link values: a `paper` value is a BibTeX citation key, the others are URLs. The page
   * resolves the key against `papers.bib`, which is why they are kept unresolved here.
   */
  links: Partial<Record<ResearchLinkKind, string>>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

/**
 * Parse `research.yml` into stories, skipping malformed entries instead of failing the build.
 *
 * An entry needs a `title` and a `summary`; link fields are optional. Anything else is ignored
 * with a warning, so a typo in the data file degrades to a missing card rather than a broken
 * build.
 */
export function parseResearchStories(raw: string): ResearchStory[] {
  const loaded = yaml.load(raw);
  if (!Array.isArray(loaded)) {
    if (loaded !== undefined && loaded !== null) {
      console.warn('[research] research.yml must be a list of stories; ignoring file.');
    }
    return [];
  }

  const stories: ResearchStory[] = [];

  for (const entry of loaded) {
    if (!isRecord(entry)) {
      console.warn('[research] skipping entry: not a mapping.');
      continue;
    }

    const title = str(entry.title);
    const summary = str(entry.summary);
    if (!title || !summary) {
      console.warn('[research] skipping entry without a title and summary:', title ?? '(untitled)');
      continue;
    }

    const links: ResearchStory['links'] = {};
    for (const kind of RESEARCH_LINK_KINDS) {
      const value = str(entry[kind]);
      if (value) links[kind] = value;
    }

    stories.push({
      title,
      summary,
      status: str(entry.status),
      order: typeof entry.order === 'number' ? entry.order : Number.MAX_SAFE_INTEGER,
      links,
    });
  }

  return stories.sort((a, b) => a.order - b.order);
}
