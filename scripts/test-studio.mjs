// Run against a disposable, isolated Wrangler local persistence directory only.
import assert from 'node:assert/strict';
const origin = 'http://127.0.0.1:8789';
const call = async (route, body, status = 200) => {
  const res = await fetch(
    origin + '/api/' + route,
    body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { Origin: origin, 'X-Studio': '1' },
          body: body instanceof Buffer ? body : JSON.stringify(body),
        },
  );
  const result = await res.json();
  assert.equal(res.status, status, JSON.stringify(result).slice(0, 180));
  return result;
};
const state = () => call('state');
let current = await state();
assert.equal(current.local, true);
assert.equal(current.catalog.revision, 'demo-v1', 'Use an empty test database');
const sample = current.catalog.items.find((x) => x.id === 'canal-city');
const id = crypto.randomUUID(),
  slug = 'zh/writing/' + id;
const f = await call(
  'media?name=sample.png',
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAgMBAgF+bTsAAAAASUVORK5CYII=',
    'base64',
  ),
);
const entry = { ...sample, title: '示例转正式', id, demo: false, cover: f.path };
const save = (version, x = entry, code = 200) => call('save', { entry: x, version }, code);
await save(0);
await save(0, entry, 409);
const v2 = { ...entry, title: '另存版本' };
await save(1, v2);
const history = await call('history?slug=' + encodeURIComponent(slug));
assert.equal(history.length, 2);
assert.equal(JSON.parse(history[1].data).title, entry.title);
assert.equal((await state()).catalog.revision, 'demo-v1');
const queue = async (mode, version, due) =>
  call('queue', {
    mode,
    slug: mode === 'clear' ? '*' : slug,
    version,
    due,
    revision: (await state()).catalog.revision,
  });
const wait = async (id, want = 'live') => {
  for (let i = 0; i < 25; i++) {
    const latest = await state();
    if (latest.tasks.find((t) => t.id === id)?.state === want) return latest.catalog;
    await call('tick', {});
    await new Promise((r) => setTimeout(r, 60));
  }
  throw Error('Unexpected state ' + JSON.stringify((await state()).tasks[0]));
};
const scheduled = await queue('publish', 1, Date.now() + 600000);
await call('task', { id: scheduled.id, action: 'move', due: Date.now() + 900000 });
await call('tick', {});
assert.equal((await state()).catalog.revision, 'demo-v1');
await call('task', { id: scheduled.id, action: 'cancel' });
await wait(scheduled.id, 'cancelled');
const planned = await queue('publish', 1, Date.now() + 650);
assert.equal((await state()).catalog.revision, 'demo-v1');
await new Promise((r) => setTimeout(r, 710));
await Promise.all([call('tick', {}), call('tick', {})]);
let out = await wait(planned.id);
assert.equal(out.items.find((x) => x.id === id).title, entry.title);
out = await wait((await queue('publish', 2)).id);
assert.equal(out.items.find((x) => x.id === id).title, v2.title);
out = await wait((await queue('clear', 0)).id);
assert.deepEqual(out.items, [v2]);
assert.equal((await call('backup')).items.length, current.catalog.items.length + 1);
out = await wait((await queue('withdraw', 2)).id);
assert.equal(out.items.length, 0);
assert.equal((await state()).drafts[0].data.title, v2.title);
await save(2, { ...entry, cover: '/media/' + crypto.randomUUID() + '.webp' });
await wait((await queue('publish', 3)).id, 'failed');
assert.equal((await state()).catalog.items.length, 0);
await save(3, JSON.parse(history[1].data));
out = await wait((await queue('publish', 4)).id);
assert.deepEqual(out.items, [entry]);
console.log(
  'PASS: media, conflict, history, reschedule, cancellation, no early publish, exact version, concurrency, revision, clear, backup, withdrawal, missing media, recovery',
);
const { chromium } = await import('playwright');
const browser = await chromium.launch({ executablePath: chromium.executablePath() });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(7500);
  await page.goto(origin);
  const button = (name) => page.getByRole('button', { name, exact: true }).click();
  await button('＋ 新建中文');
  await page.locator('.vditor-wysiwyg [contenteditable=true]').click();
  await page.keyboard.type('abc');
  await page.keyboard.insertText('春风');
  await button('Markdown');
  assert.equal((await page.locator('.source').inputValue()).trim(), 'abc春风');
  await button('保存草稿');
  await page.getByText(/已保存 · v1/).waitFor();
  assert.equal((await state()).drafts[0].data.body.trim(), 'abc春风');
  await button('立即发布');
  await button('取消');
  assert.deepEqual((await state()).catalog.items, [entry]);
  await button('立即发布');
  await button('确认发布');
  await page.getByRole('heading', { name: '编辑工作台' }).waitFor();
  const recent = (await state()).tasks[0];
  const released = await wait(recent.id);
  assert.equal(released.items.at(-1).body.trim(), 'abc春风');
  console.log('PASS: cancel, confirm and publish from editor');
  console.log('PASS: visual input, immediate Markdown switch, saved content');
} finally {
  await browser.close();
}
