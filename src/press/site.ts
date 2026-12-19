import data from './catalog.json';
import { type Catalog, type Entry, key, type Lang, path, select, single, validate } from './model';
export const catalog = data as Catalog;
const ids = new Set<string>();
for (const item of catalog.items) {
  validate(item);
  if (ids.has(key(item))) throw Error(key(item));
  ids.add(key(item));
}
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const root = (lang: Lang) => base + (lang === 'zh' ? '/' : '/en/');
export const url = (x: Entry) => base + '/' + path(x);
export const sections = [
  '',
  'writing',
  'series',
  'notes',
  'research',
  'projects',
  'publications',
  'reading',
  'about',
  'cv',
] as const;
export function pages() {
  return (['zh', 'en'] as const).flatMap((lang) => {
    const list = select(catalog.items, lang);
    return [
      ...sections.map((s) => ({
        lang,
        s,
        item: single(s) ? list.find((x) => x.kind === s) : undefined,
        route: root(lang) + (s ? s + '/' : ''),
      })),
      ...catalog.items
        .filter((x) => x.lang === lang && !single(x.kind))
        .map((item) => ({ lang, s: item.kind, item, route: url(item) })),
    ];
  });
}
export const strip = (s: string) => s.replace(/[#*_~$[\]<>]/g, ' ').slice(0, 220);
