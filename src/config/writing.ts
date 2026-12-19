/**
 * Writing vocabulary — shared by the content schema and the UI.
 *
 * This module is the single definition of the Writing vocabulary: it feeds the Zod
 * enums in `src/content.config.ts` and the category filters on the Writing pages, so
 * the schema and the UI can never drift apart.
 *
 * Categories are a frontmatter concern, not a filesystem one: posts live flat in
 * `src/content/posts/` and a post's URL never changes when it is re-categorised.
 */

/**
 * The five primary Writing categories. Every post has exactly one —
 * think "shelf, not index": tags are the index.
 */
export const WRITING_CATEGORIES = ['life', 'research', 'history', 'philosophy', 'society'] as const;

export type WritingCategory = (typeof WRITING_CATEGORIES)[number];

/** The article layouts a Writing post can render with. */
export const WRITING_LAYOUTS = ['essay', 'distill'] as const;

export type WritingLayout = (typeof WRITING_LAYOUTS)[number];
