import { pages } from '../site';
export function GET() {
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages()
      .map((p) => '<url><loc>' + new URL(p.route, import.meta.env.SITE) + '</loc></url>')
      .join('')}</urlset>`,
  );
}
