import { Buffer } from 'node:buffer';
import { sign } from 'node:crypto';
import { media, key } from '../src/press/model.ts';
const file = 'src/press/catalog.json';
export const headers = { 'User-Agent': 'Mouseion-Studio', Accept: 'application/vnd.github+json' };
const encode = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
export async function client(env) {
  const now = Math.floor(Date.now() / 1000);
  const input =
    encode({ alg: 'RS256', typ: 'JWT' }) +
    '.' +
    encode({ iat: now - 60, exp: now + 480, iss: env.APP_ID });
  const jwt =
    input +
    '.' +
    sign('RSA-SHA256', Buffer.from(input), env.APP_KEY.replaceAll('\\n', '\n')).toString(
      'base64url',
    );
  async function api(path, auth, body, method, raw = false) {
    const res = await fetch('https://api.github.com' + path, {
      headers: {
        ...headers,
        Authorization: 'Bearer ' + auth,
        ...(raw ? { Accept: 'application/vnd.github.raw+json' } : {}),
      },
      method: method || (body ? 'POST' : 'GET'),
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw Error('GitHub ' + res.status + ' · ' + path.split('?')[0]);
    return res.json();
  }
  const root = '/repos/' + env.REPO;
  const install = await api(root + '/installation', jwt);
  const { token } = await api('/app/installations/' + install.id + '/access_tokens', jwt, {
    repositories: [env.REPO.split('/')[1]],
  });
  return (path, body, method, raw) => api(root + path, token, body, method, raw);
}
export async function readLive(env, local) {
  if (local) {
    const row = await env.DB.prepare('SELECT data FROM local_store WHERE id=1').first();
    if (row) return { catalog: JSON.parse(row.data) };
    const seed = await import('../src/press/catalog.json');
    return { catalog: seed.default };
  }
  const gh = await client(env);
  const commit = await gh('/commits/main');
  const catalog = await gh('/contents/' + file + '?ref=' + commit.sha, null, 'GET', true);
  return { catalog, gh, commit };
}
export async function writeLive(env, live, next, task) {
  const before = media(live.catalog.items),
    after = media(next.items);
  const tree = [
    { path: file, type: 'blob', mode: '100644', content: JSON.stringify(next, null, 2) + '\n' },
  ];
  for (const path of after) {
    if (before.has(path)) continue;
    const bytes = await env.MEDIA.get(path, 'arrayBuffer');
    if (!bytes) throw Error('配图尚未同步，请稍后重试');
    if (live.gh) {
      const { sha } = await live.gh('/git/blobs', {
        encoding: 'base64',
        content: Buffer.from(bytes).toString('base64'),
      });
      tree.push({ path: 'press-public' + path, type: 'blob', mode: '100644', sha });
    }
  }
  for (const path of before)
    if (!after.has(path))
      tree.push({ path: 'press-public' + path, type: 'blob', mode: '100644', sha: null });
  if (!live.gh) {
    await env.DB.prepare('INSERT OR REPLACE INTO local_store VALUES(1,?)')
      .bind(JSON.stringify(next))
      .run();
    return 'local';
  }
  const { gh, commit } = live;
  const base_tree = commit.commit.tree.sha;
  const nextTree = await gh('/git/trees', { base_tree, tree });
  const result = await gh('/git/commits', {
    message: 'content: ' + task.mode + ' ' + task.slug + ' (' + task.id + ')',
    tree: nextTree.sha,
    parents: [commit.sha],
  });
  await gh('/git/refs/heads/main', { sha: result.sha, force: false }, 'PATCH');
  return result.sha;
}
export function baseline(catalog, slug) {
  return slug === '*'
    ? catalog.revision
    : JSON.stringify(catalog.items.find((x) => key(x) === slug) || null);
}
