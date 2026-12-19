import { katex } from '@mdit/plugin-katex';
import MarkdownIt from 'markdown-it';
import footnote from 'markdown-it-footnote';
export function renderArticle(body: string, base = '') {
  const toc: { id: string; text: string; level: string }[] = [];
  const md = new MarkdownIt({ html: false, linkify: false, breaks: false })
    .use(footnote as unknown as (md: MarkdownIt) => void)
    .use(katex, { trust: false, strict: false, throwOnError: false });
  const esc = md.utils.escapeHtml;
  md.renderer.rules.heading_open = (tokens, i) => {
    const level = tokens[i].tag,
      id = 'section-' + (toc.length + 1);
    toc.push({ id, level, text: tokens[i + 1].content });
    return '<' + level + ' id="' + id + '">';
  };
  md.renderer.rules.image = (tokens, i) => {
    const t = tokens[i],
      src = t.attrGet('src') || '',
      alt = esc(t.content);
    if (!/^\/media\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(src)) return alt;
    return (
      '<img loading="lazy" alt="' +
      alt +
      '" src="' +
      base +
      src +
      '">' +
      (t.attrGet('title') ? '<span class="caption">' + esc(t.attrGet('title')!) + '</span>' : '')
    );
  };
  const original = md.renderer.rules.fence!;
  md.renderer.rules.fence = (tokens, i, opts, env, self) => {
    const t = tokens[i];
    if (t.info.trim() === 'mermaid') return '<pre class="mermaid">' + esc(t.content) + '</pre>';
    return original(tokens, i, opts, env, self);
  };
  return { html: md.render(body), toc };
}
