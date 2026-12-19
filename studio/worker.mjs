import { Buffer } from 'node:buffer';
import { key, validate } from '../src/press/model.ts';
import { baseline, headers, readLive } from './github.mjs';
import { tick } from './queue.mjs';
const token = () => crypto.randomUUID();
const json = (v, status = 200) => Response.json(v, { status });
const deny = (msg, status = 400) => json({ error: msg }, status);
const cookie = (name, value, ttl) =>
  '__Host-' + name + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + ttl;
const redirect = (url, c) =>
  new Response(null, { status: 302, headers: { Location: url, 'Set-Cookie': c } });
async function login(env, u, cookies) {
  const cb = u.origin + '/callback';
  if (!env.CLIENT_ID || !env.CLIENT_SECRET || !env.APP_ID || !env.APP_KEY)
    return deny('尚未完成 GitHub App 配置', 503);
  if (u.pathname === '/login') {
    const state = token(),
      verifier = token() + token();
    const challenge = Buffer.from(
      await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)),
    ).toString('base64url');
    const params = new URLSearchParams({
      client_id: env.CLIENT_ID,
      redirect_uri: cb,
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
    });
    return redirect(
      'https://github.com/login/oauth/authorize?' + params,
      cookie('login', state + '.' + verifier, 600),
    );
  }
  const [state, code_verifier] = (cookies['__Host-login'] || '').split('.');
  if (
    !state ||
    !code_verifier ||
    state !== u.searchParams.get('state') ||
    !u.searchParams.has('code')
  )
    return deny('登录请求失效，请重新登录', 403);
  const result = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json' },
    body: new URLSearchParams({
      client_id: env.CLIENT_ID,
      client_secret: env.CLIENT_SECRET,
      redirect_uri: cb,
      code: u.searchParams.get('code'),
      code_verifier,
    }),
  });
  const oauth = await result.json();
  if (!oauth.access_token) return deny('GitHub 验证未完成', 403);
  const who = await fetch('https://api.github.com/user', {
    headers: { ...headers, Authorization: 'Bearer ' + oauth.access_token },
  });
  if (!who.ok || String((await who.json()).id) !== env.OWNER)
    return deny('此后台仅供站主使用', 403);
  const id = token();
  await env.DB.prepare('INSERT INTO sessions VALUES(?,?)')
    .bind(id, Date.now() + 43200000)
    .run();
  const response = redirect('/', cookie('session', id, 43200));
  response.headers.append('Set-Cookie', cookie('login', '', 0));
  return response;
}
async function handle(req, env, ctx) {
  const u = new URL(req.url),
    path = u.pathname,
    db = env.DB;
  const local =
    env.DEV_LOCAL === 'yes' &&
    u.protocol === 'http:' &&
    ['127.0.0.1', 'localhost'].includes(u.hostname);
  const cookies = Object.fromEntries(
    (req.headers.get('cookie') || '').split(/; */).map((c) => c.split('=')),
  );
  if (path === '/login' || path === '/callback') return login(env, u, cookies);
  const sid = cookies['__Host-session'] || '';
  const signed =
    local ||
    !!(
      sid &&
      (await db
        .prepare('SELECT 1 FROM sessions WHERE id=? AND expires>?')
        .bind(sid, Date.now())
        .first())
    );
  const post = req.method === 'POST';
  if (post && (req.headers.get('origin') !== u.origin || req.headers.get('X-Studio') !== '1'))
    return deny('需要同源请求', 403);
  if (!signed) {
    if (!post && ['/mark.svg', '/style.css', '/_colors.css', '/reader.css'].includes(path)) return env.ASSETS.fetch(req);
    if (path === '/') return env.ASSETS.fetch(new URL('/signin', u));
    return deny('请使用站主账号登录', 401);
  }
  if (!post) {
    if (path === '/api/state') {
      const { catalog } = await readLive(env, local);
      const drafts = await db
        .prepare(
          'SELECT data,version,saved FROM versions JOIN (SELECT slug,max(version) version FROM versions GROUP BY slug) USING(slug,version) ORDER BY saved DESC',
        )
        .all();
      const tasks = await db
        .prepare(
          'SELECT id,slug,mode,version,due,state,info,sha FROM tasks ORDER BY changed DESC LIMIT 200',
        )
        .all();
      const files = await db.prepare('SELECT * FROM files ORDER BY created DESC').all();
      return json({
        catalog,
        local,
        site: env.SITE,
        files: files.results,
        tasks: tasks.results,
        drafts: drafts.results.map((d) => ({ ...d, data: JSON.parse(d.data) })),
      });
    }
    if (path === '/api/history')
      return json(
        (
          await db
            .prepare(
              'SELECT version,saved,data FROM versions WHERE slug=? ORDER BY version DESC LIMIT 80',
            )
            .bind(u.searchParams.get('slug') || '')
            .all()
        ).results,
      );
    if (path.startsWith('/media/')) {
      const f = await env.MEDIA.getWithMetadata(path, 'arrayBuffer');
      if (!f.value) return deny('图片不存在或尚未同步', 404);
      return new Response(f.value, { headers: { 'Content-Type': f.metadata.type } });
    }
    if (path === '/api/backup') {
      const copy = await db
        .prepare('SELECT data FROM backups ORDER BY created DESC LIMIT 1')
        .first();
      return json(copy ? JSON.parse(copy.data) : null);
    }
    return env.ASSETS.fetch(req);
  }
  if (path === '/api/logout') {
    await db.prepare('DELETE FROM sessions WHERE id=?').bind(sid).run();
    return json({ ok: true });
  }
  if (path === '/api/media') {
    const b = new Uint8Array(await req.arrayBuffer());
    if (b.length > 1500000) return deny('图片超过 1.5 MB');
    const type =
      b[0] === 255 && b[1] === 216 && b[2] === 255
        ? 'jpg'
        : b[0] === 137 && b[1] === 80 && b[2] === 78 && b[3] === 71
          ? 'png'
          : Buffer.from(b.slice(8, 12)).toString() === 'WEBP'
            ? 'webp'
            : '';
    if (!type) return deny('请使用 JPEG、PNG 或 WebP');
    const name = u.searchParams.get('name')?.slice(0, 100) || '图片',
      id = '/media/' + token() + '.' + type;
    await env.MEDIA.put(id, b, {
      metadata: { type: type === 'jpg' ? 'image/jpeg' : 'image/' + type },
    });
    await db.prepare('INSERT INTO files VALUES(?,?,?)').bind(id, name, Date.now()).run();
    return json({ path: id, name });
  }
  const input = await req.json();
  if (path === '/api/save') {
    const x = validate(input.entry),
      slug = key(x),
      v = Number(input.version);
    if (!Number.isSafeInteger(v) || v < 0) return deny('无效版本号');
    const result = await db
      .prepare(
        'INSERT OR IGNORE INTO versions SELECT ?,?,?,? WHERE (SELECT coalesce(max(version),0) FROM versions WHERE slug=?)=?',
      )
      .bind(slug, v + 1, JSON.stringify(x), Date.now(), slug, v)
      .run();
    if (!result.meta.changes)
      return deny('另一台设备已保存更新。请先下载当前稿件，再刷新查看新版本。', 409);
    return json({ version: v + 1 });
  }
  if (path === '/api/queue') {
    const { mode, slug, version } = input;
    if (
      !['publish', 'withdraw', 'clear'].includes(mode) ||
      typeof slug !== 'string' ||
      (mode === 'clear') !== (slug === '*')
    )
      return deny('无效发布操作');
    const due = Number(input.due || Date.now());
    if (!Number.isSafeInteger(due)) return deny('时间无效');
    const { catalog } = await readLive(env, local);
    if (input.revision !== catalog.revision)
      return deny('线上内容已变化，请刷新后核对发布范围', 409);
    if (mode !== 'clear') {
      const row = await db
        .prepare('SELECT data FROM versions WHERE slug=? AND version=?')
        .bind(slug, version)
        .first();
      if (!row) return deny('请先保存稿件');
    }
    const id = token();
    const r = await db
      .prepare(
        "INSERT OR IGNORE INTO tasks (id,slug,version,mode,due,base,state,changed) VALUES(?,?,?,?,?,?,'waiting',?)",
      )
      .bind(id, slug, version || 0, mode, due, baseline(catalog, slug), Date.now())
      .run();
    if (!r.meta.changes) return deny('已有发布任务，请先取消或等待完成', 409);
    if (due <= Date.now()) ctx.waitUntil(tick(env, local));
    return json({ id });
  }
  if (path === '/api/task') {
    const task = await db.prepare('SELECT * FROM tasks WHERE id=?').bind(input.id).first();
    if (!task) return deny('任务不存在');
    const { action } = input;
    const due = Number(input.due || Date.now());
    if (!Number.isSafeInteger(due) || !['retry', 'cancel', 'move'].includes(action))
      return deny('任务操作无效');
    if (action === 'retry' && task.state === 'failed' && task.sha && !local) {
      const { gh, commit } = await readLive(env, false);
      if (commit.sha !== task.sha) return deny('主分支已变化，请重新核对当前发布版本');
      const runs = await gh('/actions/workflows/deploy.yml/runs?head_sha=' + task.sha);
      const run = runs.workflow_runs[0];
      if (run && run.conclusion !== 'success') await gh('/actions/runs/' + run.id + '/rerun', {});
    }
    const r = await db
      .prepare("UPDATE OR IGNORE tasks SET state=?,due=?,info='',changed=? WHERE id=? AND state=?")
      .bind(
        action === 'cancel' ? 'cancelled' : 'waiting',
        due,
        Date.now(),
        input.id,
        action === 'retry' ? 'failed' : 'waiting',
      )
      .run();
    if (!r.meta.changes) return deny('任务已经变更，请刷新', 409);
    return json({ ok: true });
  }
  if (local && path === '/api/tick') {
    await tick(env, true);
    return json({ ok: true });
  }
  return deny('未找到接口', 404);
}
export default {
  async fetch(req, env, ctx) {
    let response;
    try {
      response = await handle(req, env, ctx);
    } catch (err) {
      response = deny(
        err.message.startsWith('GitHub ')
          ? err.message
          : /^[\u4e00-\u9fa5]/.test(err.message)
            ? err.message
            : '请求未完成，请检查服务配置或网络并重试',
        500,
      );
    }
    const out = new Response(response.body, response);
    out.headers.set('Cache-Control', 'no-store, private');
    out.headers.set('Referrer-Policy', 'no-referrer');
    out.headers.set('X-Content-Type-Options', 'nosniff');
    out.headers.set('X-Robots-Tag', 'noindex, nofollow');
    out.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    );
    return out;
  },
  async scheduled(_, env) {
    await env.DB.prepare('DELETE FROM sessions WHERE expires<?').bind(Date.now()).run();
    await tick(env);
  },
};
