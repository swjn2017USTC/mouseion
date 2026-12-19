export const kinds = [
  'settings',
  'about',
  'writing',
  'notes',
  'research',
  'projects',
  'publications',
  'cv',
  'reading',
] as const;
export type Kind = (typeof kinds)[number];
export type Lang = 'zh' | 'en';
export type Entry = {
  id: string;
  kind: Kind;
  lang: Lang;
  title: string;
  body: string;
  demo: boolean;
  subtitle?: string;
  date?: string;
  tags?: string;
  category?: string;
  series?: string;
  order?: number;
  cover?: string;
  url?: string;
  author?: string;
  nav?: string;
  pinned?: boolean;
  featured?: boolean;
  technical?: boolean;
};
export type Catalog = { revision: string; items: Entry[] };
export const key = (x: Entry) => x.lang + '/' + x.kind + '/' + x.id;
export const path = (x: Entry) =>
  (x.lang === 'en' ? 'en/' : '') +
  x.kind +
  '/' +
  (x.kind === 'about' || x.kind === 'cv' ? '' : x.id + '/');
export const single = (kind: string) => ['settings', 'cv', 'about'].includes(kind);
export function select(items: Entry[], lang: Lang) {
  const map = new Map<string, Entry>();
  for (const x of items) {
    const k = x.kind + '/' + x.id;
    if (!map.has(k) || x.lang === lang) map.set(k, x);
  }
  return [...map.values()].sort(
    (a, b) => (b.date || '').localeCompare(a.date || '') || (a.order ?? 99) - (b.order ?? 99),
  );
}
export const mediaPattern = /\/media\/[a-f0-9-]{36}\.(?:webp|jpg|png)/g;
export function media(items: Entry[]) {
  return new Set(
    items.flatMap((x) => [x.cover || '', x.body].flatMap((v) => v.match(mediaPattern) || [])),
  );
}
export function validate(x: Entry) {
  if (
    !x ||
    !kinds.includes(x.kind) ||
    !['zh', 'en'].includes(x.lang) ||
    typeof x.id !== 'string' ||
    !/^[a-z0-9][a-z0-9-]{0,79}$/.test(x.id) ||
    (single(x.kind) && x.id !== 'index')
  )
    throw Error('无效的栏目、语言或网址');
  if (
    typeof x.demo !== 'boolean' ||
    typeof x.title !== 'string' ||
    !x.title.trim() ||
    typeof x.body !== 'string' ||
    x.title.length > 180 ||
    JSON.stringify(x).length > 350000
  )
    throw Error('请检查标题和内容长度');
  for (const k of [
    'category',
    'tags',
    'author',
    'series',
    'date',
    'subtitle',
    'url',
    'cover',
    'nav',
  ] as const)
    if (x[k] !== undefined && typeof x[k] !== 'string') throw Error('字段格式错误');
  if (x.url && !/^https:\/\/[^\s]+$/i.test(x.url)) throw Error('链接需使用 https');
  if (x.cover && !/^\/media\/[a-f0-9-]{36}\.(webp|jpg|png)$/.test(x.cover))
    throw Error('请从媒体库选择封面');
  if (x.date && !/^\d{4}-\d\d-\d\d$/.test(x.date)) throw Error('日期格式错误');
  if (x.order !== undefined && !Number.isFinite(x.order)) throw Error('顺序必须是数字');
  if (x.nav && x.nav.split(',').some((k) => !kinds.some((v) => v === k && v !== 'settings')))
    throw Error('导航栏目无效');
  return x;
}
export function applyChange(c: Catalog, entry: Entry | null, mode: string, revision: string) {
  let items = c.items;
  if (mode === 'clear') items = items.filter((x) => !x.demo);
  else if (entry) {
    validate(entry);
    items = items.filter((x) => key(x) !== key(entry));
    if (mode === 'publish') items = [...items, entry];
  } else throw Error('缺少稿件');
  return { revision, items };
}
