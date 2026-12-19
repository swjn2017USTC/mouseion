import { catalog, url } from '../site';
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export function GET() {
  const origin = import.meta.env.SITE;
  const items = catalog.items
    .filter((x) => ['writing', 'notes'].includes(x.kind))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Mouseion</title><link>${origin}</link><description>Mouseion</description>${items.map((x) => `<item><title>${x.demo ? '[Demo] ' : ''}${escape(x.title)}</title><description>${escape(x.subtitle || '')}</description><link>${new URL(url(x), origin)}</link><guid>${new URL(url(x), origin)}</guid></item>`).join('')}</channel></rss>`,
  );
}
