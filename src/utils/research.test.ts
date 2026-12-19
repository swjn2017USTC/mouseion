import { describe, expect, it, vi } from 'vitest';

import { parseResearchStories } from './research';

describe('parseResearchStories', () => {
  it('parses a well-formed story with every link kind', () => {
    const stories = parseResearchStories(`
- title: Story
  summary: What it is about.
  status: current
  order: 2
  paper: somekey2024
  code: https://github.com/example/repo
  project: /projects/thing
  website: https://example.com
`);
    expect(stories).toHaveLength(1);
    expect(stories[0]).toMatchObject({
      title: 'Story',
      summary: 'What it is about.',
      status: 'current',
      order: 2,
      links: {
        paper: 'somekey2024',
        code: 'https://github.com/example/repo',
        project: '/projects/thing',
        website: 'https://example.com',
      },
    });
  });

  it('sorts by order and keeps unordered stories last', () => {
    const stories = parseResearchStories(`
- title: Later
  summary: b
  order: 2
- title: First
  summary: a
  order: 1
- title: Unordered
  summary: c
`);
    expect(stories.map((s) => s.title)).toEqual(['First', 'Later', 'Unordered']);
  });

  it('skips entries without a title or summary instead of throwing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const stories = parseResearchStories(`
- title: Only a title
- summary: Only a summary
- 42
- title: Valid
  summary: kept
`);
    expect(stories.map((s) => s.title)).toEqual(['Valid']);
    warn.mockRestore();
  });

  it('returns an empty list for a non-list document', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(parseResearchStories('title: not a list')).toEqual([]);
    expect(parseResearchStories('')).toEqual([]);
    warn.mockRestore();
  });

  it('drops blank link values rather than rendering empty links', () => {
    const stories = parseResearchStories(`
- title: Story
  summary: text
  code: '   '
`);
    expect(stories[0].links).toEqual({});
  });
});
