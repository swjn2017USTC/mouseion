// One-time local GitHub App manifest handshake. No secrets in output or arguments.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
const origin = new URL(process.argv[2]).origin;
if (!origin.startsWith('https://') || !existsSync('.wrangler-live.json'))
  throw Error('请检查正式后台地址和本地部署配置');
const state = randomUUID(),
  port = 23876,
  local = 'http://127.0.0.1:' + port;
const manifest = {
  name: 'Mouseion Studio 55471449',
  url: origin,
  redirect_url: local + '/complete',
  callback_urls: [origin + '/callback'],
  public: false,
  hook_attributes: { url: origin + '/hooks', active: false },
  default_permissions: { contents: 'write', actions: 'write' },
  default_events: [],
};
let pending,
  done = false;
const server = createServer(async (req, res) => {
  const u = new URL(req.url, local);
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/html; charset=UTF-8');
  res.setHeader('X-Frame-Options', 'DENY');
  if (req.headers.host !== '127.0.0.1:' + port) {
    res.writeHead(403);
    return res.end();
  }
  if (u.pathname === '/' + state && !pending) {
    return res.end(
      `<form action="https://github.com/settings/apps/new?state=${state}" method="post"><input type="hidden" name="manifest" value='${JSON.stringify(manifest)}'><button>在 GitHub 创建 Mouseion 私有应用</button></form><script>document.forms[0].submit()</script>`,
    );
  }
  if (
    u.pathname === '/complete' &&
    u.searchParams.get('state') === state &&
    u.searchParams.get('code') &&
    !done
  ) {
    done = true;
    try {
      if (!pending) {
        const code = u.searchParams.get('code');
        if (!/^[a-zA-Z0-9_-]+$/.test(code)) throw Error();
        const answer = spawnSync('curl', ['-fsS', '-K', '-'], {
          input: `url = "https://api.github.com/app-manifests/${code}/conversions"\nrequest = "POST"\nheader = "Accept: application/vnd.github+json"\n`,
          encoding: 'utf8',
        });
        if (answer.status !== 0) throw Error();
        pending = JSON.parse(answer.stdout);
      }
      const { id, slug, pem, owner, client_id, client_secret } = pending;
      if (!id || !pem || !client_id || !client_secret || String(owner.id) !== '55471449')
        throw Error();
      const save = spawnSync(
        'yarn',
        ['wrangler', 'secret', 'bulk', '--config', '.wrangler-live.json'],
        {
          input: JSON.stringify({
            APP_ID: String(id),
            APP_KEY: pem,
            CLIENT_ID: client_id,
            CLIENT_SECRET: client_secret,
          }),
          encoding: 'utf8',
          timeout: 90000,
        },
      );
      if (save.status !== 0) throw Error();
      console.log('Credentials stored. Install app:', slug);
      const next = 'https://github.com/apps/' + encodeURIComponent(slug) + '/installations/new';
      res.writeHead(302, { Location: next });
      res.end();
      server.close();
    } catch {
      done = false;
      console.log('Configuration incomplete; retry in browser.');
      res.end('未完成配置。请检查本机网络后刷新当前页面重试。');
    }
    return;
  }
  res.writeHead(404);
  res.end();
});
server.listen(port, '127.0.0.1', () => {
  console.log('Waiting for GitHub registration on loopback');
  spawnSync('open', [local + '/' + state]);
});
