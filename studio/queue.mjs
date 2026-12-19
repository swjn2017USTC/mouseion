import { applyChange } from '../src/press/model.ts';
import { baseline, readLive, writeLive } from './github.mjs';
export async function tick(env, local = false) {
  const db = env.DB;
  const now = Date.now();
  const set = (t, state, info = '', sha = t.sha) =>
    db
      .prepare('UPDATE tasks SET state=?,info=?,sha=?,changed=? WHERE id=? AND state=?')
      .bind(state, info, sha, Date.now(), t.id, t.state)
      .run();
  const busy = await db
    .prepare("SELECT * FROM tasks WHERE state IN ('running','building') LIMIT 1")
    .first();
  if (busy) {
    if (busy.state === 'running') {
      if (now - busy.changed > 240000) await set(busy, 'failed', '处理超时，请检查仓库后重试');
      return;
    }
    const check = await fetch(env.SITE + '/revision.json?v=' + now, { cache: 'no-store' });
    if (check.ok && (await check.json()).revision === busy.id) {
      await set(busy, 'live');
      return;
    }
    const { gh } = await readLive(env, local);
    const runs = await gh('/actions/workflows/deploy.yml/runs?head_sha=' + busy.sha);
    const run = runs.workflow_runs[0];
    if (
      (run?.status === 'completed' && run.conclusion !== 'success') ||
      now - busy.changed > 1800000
    )
      await set(busy, 'failed', '已公开提交，部署失败或页面版本未确认，请检查 Actions');
    return;
  }
  const task = await db
    .prepare("SELECT * FROM tasks WHERE state='waiting' AND due<=? ORDER BY due LIMIT 1")
    .bind(now)
    .first();
  if (!task) return;
  const lock = await db
    .prepare(
      "UPDATE tasks SET state='running',changed=? WHERE id=? AND state='waiting' AND due<=? AND NOT EXISTS(SELECT 1 FROM tasks WHERE state IN ('running','building'))",
    )
    .bind(now, task.id, now)
    .run();
  if (!lock.meta.changes) return;
  task.state = 'running';
  try {
    const current = await readLive(env, local);
    if (current.catalog.revision === task.id) {
      await set(task, local ? 'live' : 'building', '', current.commit?.sha || 'local');
      return;
    }
    if (baseline(current.catalog, task.slug) !== task.base)
      throw Error('公开版本有变化，请核对后重新发布');
    const row = await db
      .prepare('SELECT data FROM versions WHERE slug=? AND version=?')
      .bind(task.slug, task.version)
      .first();
    if (task.mode !== 'clear' && !row) throw Error('找不到选定的稿件版本');
    const next = applyChange(
      current.catalog,
      row ? JSON.parse(row.data) : null,
      task.mode,
      task.id,
    );
    await db
      .prepare('INSERT OR IGNORE INTO backups VALUES(?,?,?)')
      .bind(task.id, JSON.stringify(current.catalog), now)
      .run();
    const sha = await writeLive(env, current, next, task);
    await set(task, local ? 'live' : 'building', '', sha);
  } catch (err) {
    await set(task, 'failed', err.message);
  }
}
