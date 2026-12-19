import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { key, kinds, single, validate } from '../src/press/model.ts';
import { labels } from '../src/press/labels.ts';
import { renderArticle } from '../src/press/markdown.ts';
import templates from './templates.json';
const names = labels.zh;
const status = {
  waiting: '待发布',
  running: '正在提交',
  building: '已公开提交 · 部署中',
  live: '已上线',
  cancelled: '已取消',
  failed: '发布异常',
};
const modes = { publish: '发布', withdraw: '撤回', clear: '清除示例' };
const other = (lang) => (lang === 'zh' ? 'en' : 'zh');
const dt = (t) => new Date(t).toLocaleString('zh-CN');
const day = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const clone = (x) => structuredClone(x);
async function api(path, data) {
  const r = await fetch(
    '/api/' + path,
    data === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'X-Studio': '1' },
          body: data instanceof Blob ? data : JSON.stringify(data),
        },
  );
  if (r.status === 401) {
    throw Error('会话已过期，请下载文稿后重新登录');
  }
  const v = await r.json();
  if (!r.ok) throw Error(v.error || '操作失败');
  return v;
}
function download(x, name = 'mouseion-backup.json') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(x, null, 2)], { type: 'application/json' }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function Visual({ value, onChange, editor }) {
  const node = useRef();
  useEffect(() => {
    let active = true,
      ready = false;
    const host = node.current;
    // Vditor debounces its callback. Flush native edits before a mode switch
    // or save, without normalizing an untouched Markdown document.
    let last;
    const sync = () => {
      if (!active || !ready) return;
      const text = instance.getValue();
      if (text !== last) {
        last = text;
        onChange(text);
      }
    };
    const capture = (e) => {
      if (!e.isComposing) queueMicrotask(sync);
    };
    const events = ['input', 'compositionend', 'focusout', 'click'];
    const instance = new window.Vditor(host, {
      value,
      lang: 'zh_CN',
      mode: 'wysiwyg',
      cdn: '/vendor',
      icon: '',
      cache: { enable: false },
      height: 520,
      toolbarConfig: { pin: false },
      toolbar: [
        'headings',
        'bold',
        'italic',
        'strike',
        '|',
        'list',
        'ordered-list',
        'check',
        'quote',
        'line',
        'code',
        'inline-code',
        'link',
        'table',
        'undo',
        'redo',
        'fullscreen',
      ],
      preview: {
        hljs: { enable: false },
        math: { engine: 'KaTeX' },
        markdown: { sanitize: true, footnotes: true },
      },
      after() {
        if (!active) return;
        last = instance.getValue();
        ready = true;
        editor.current = instance;
        for (const event of events) host.addEventListener(event, capture, true);
      },
      input: sync,
    });
    return () => {
      active = false;
      editor.current = null;
      for (const event of events) host.removeEventListener(event, capture, true);
      if (ready) instance.destroy();
    };
  }, []);
  return <div ref={node} />;
}
function Preview({ x, mobile }) {
  const host = useRef();
  const { html } = renderArticle(x.body);
  useEffect(() => {
    const el = host.current;
    if (!el.querySelector('.mermaid')) return;
    const go = () => {
      if (!el.isConnected) return;
      window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict' });
      window.mermaid.run({ nodes: el.querySelectorAll('.mermaid') });
    };
    if (window.mermaid) go();
    else {
      const s = document.createElement('script');
      s.src = '/vendor/dist/js/mermaid/mermaid.min.js';
      s.onload = go;
      document.head.append(s);
    }
  }, [html]);
  return (
    <article className={'preview ' + (mobile ? 'mobile' : '')} lang={x.lang}>
      <div className="eyebrow">
        {labels[x.lang][x.kind]}　{x.demo && labels[x.lang].demo}
      </div>
      <h1>{x.title}</h1>
      <p className="deck">{x.subtitle}</p>
      <div className="byline">
        {x.author}　{x.date}
      </div>
      {x.cover && <img className="cover" src={x.cover} />}
      <div className="prose" ref={host} dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
function Studio() {
  const [data, setData] = useState(),
    [page, setPage] = useState('内容'),
    [kind, setKind] = useState('writing'),
    [filter, setFilter] = useState(''),
    [q, setQ] = useState(''),
    [msg, notice] = useState(''),
    [err, warn] = useState('');
  const [doc, update] = useState(null),
    [mode, view] = useState('可视化'),
    [when, schedule] = useState(''),
    [history, versions] = useState([]),
    [saved, setSaved] = useState(''),
    [panel, pane] = useState(''),
    [busy, working] = useState(false);
  const current = useRef(null),
    ver = useRef(0),
    editor = useRef(),
    timer = useRef(),
    dirty = useRef(false),
    inflight = useRef(),
    source = useRef(),
    origin = useRef('');
  const run =
    (fn) =>
    async (...args) => {
      try {
        warn('');
        notice('');
        await fn(...args);
      } catch (e) {
        warn(e.message);
      }
    };
  async function refresh() {
    const v = await api('state');
    setData(v);
    return v;
  }
  useEffect(() => {
    run(refresh)();
    const before = (e) => {
      if (dirty.current || inflight.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', before);
    return () => window.removeEventListener('beforeunload', before);
  }, []);
  useEffect(() => {
    if (!data || doc || page !== '发布记录') return;
    const id = setInterval(
      async () => {
        try {
          if (data.local) await api('tick', {});
          await refresh();
        } catch (e) {
          warn(e.message);
        }
      },
      data.local ? 3000 : 30000,
    );
    return () => clearInterval(id);
  }, [page, doc, data?.local]);
  const all = new Map((data?.catalog.items || []).map((a) => [key(a), { data: a, version: 0 }]));
  for (const d of data?.drafts || []) all.set(key(d.data), d);
  const live = (x) => data.catalog.items.find((a) => key(x) === key(a));
  const entryStatus = (d) =>
    !live(d.data)
      ? '草稿'
      : JSON.stringify(live(d.data)) === JSON.stringify(d.data)
        ? '已发布'
        : '修订中';
  const guard = (x) => /<\/?[A-Z][\w.]*[\s/>]|<script|^import .+from /m.test(x.body);
  function open(x, v = 0) {
    current.current = x;
    ver.current = v;
    origin.current = data.catalog.revision;
    dirty.current = false;
    clearTimeout(timer.current);
    update(x);
    setSaved(v ? '已保存 · v' + v : '');
    pane('');
    versions([]);
    schedule('');
    view(guard(x) ? 'Markdown' : '可视化');
    scrollTo(0, 0);
  }
  function start(k, lang = 'zh', template) {
    const item = clone(
      template || { lang, kind: k, body: '', title: '未命名', demo: false, date: day() },
    );
    item.id = single(k) ? 'index' : 'entry-' + crypto.randomUUID().slice(0, 8);
    if (single(k) && all.has(key(item))) return warn('该栏目已有内容，请使用编辑或替换功能');
    if (template) {
      item.demo = false;
      item.pinned = false;
      item.featured = false;
    }
    open(item);
  }
  async function save(force = false) {
    clearTimeout(timer.current);
    if (inflight.current) await inflight.current;
    if (!dirty.current && (!force || ver.current)) return;
    const x = validate(current.current);
    const v = ver.current;
    setSaved('正在保存…');
    const job = api('save', { entry: x, version: v })
      .then((r) => {
        ver.current = r.version;
        dirty.current = current.current !== x;
        setSaved(dirty.current ? '尚未同步' : '已保存 · v' + r.version);
        warn('');
      })
      .catch((e) => {
        setSaved('尚未同步');
        throw e;
      })
      .finally(() => {
        inflight.current = null;
      });
    inflight.current = job;
    await job;
  }
  function change(p) {
    current.current = { ...current.current, ...p };
    update(current.current);
    dirty.current = true;
    setSaved('尚未同步');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save().catch((e) => warn(e.message)), 1400);
  }
  function insert(s) {
    if (mode === '可视化' && editor.current) {
      editor.current.focus();
      editor.current.insertValue(s, true);
      change({ body: editor.current.getValue() });
    } else {
      const t = source.current,
        i = t?.selectionStart ?? doc.body.length;
      change({ body: doc.body.slice(0, i) + s + doc.body.slice(t?.selectionEnd ?? i) });
      view('Markdown');
    }
  }
  async function leave() {
    if (dirty.current || inflight.current) await save();
    await refresh();
    update(null);
    current.current = null;
    scrollTo(0, 0);
  }
  const reviewDialog = useRef();
  const [review, setReview] = useState(null);
  async function queue(action, confirmed = false) {
    if (busy) return;
    const due = action === 'publish' && when ? new Date(when).getTime() : Date.now();
    if (action === 'publish' && when && due <= Date.now()) throw Error('请设置未来的发布时间');
    const title =
      action === 'clear'
        ? '清除 ' +
          data.catalog.items.filter((x) => x.demo).length +
          ' 项已发布的演示内容？正式内容和私有草稿会保留。'
        : action === 'withdraw'
          ? '撤回当前网页？公开历史记录可能保留。'
          : '将此版本及引用图片' +
            (when ? '于 ' + dt(due) : '立即') +
            '提交到' +
            (data.local ? '本地模拟环境' : '公开仓库') +
            '？';
    if (!confirmed) {
      setReview({ action, title });
      reviewDialog.current.showModal();
      return;
    }
    working(true);
    try {
      if (action !== 'clear') await save(true);
      const slug = action === 'clear' ? '*' : key(current.current);
      await api('queue', {
        mode: action,
        slug,
        version: ver.current,
        due,
        revision: action === 'clear' ? data.catalog.revision : origin.current,
      });
      update(null);
      current.current = null;
      setPage('发布记录');
      await refresh();
      scrollTo(0, 0);
    } finally {
      working(false);
    }
  }
  async function task(t, action) {
    let due;
    if (action === 'move') {
      const val = prompt(
        '输入本地时间，例如 2027-01-05 09:30',
        new Date(t.due - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16),
      );
      if (!val) return;
      due = Date.parse(val);
      if (!(due > Date.now())) throw Error('请设置未来的时间');
    }
    await api('task', { action, id: t.id, due });
    await refresh();
  }
  async function upload(f) {
    if (!f) return;
    const img = await createImageBitmap(f),
      c = document.createElement('canvas'),
      s = Math.min(1, 2200 / Math.max(img.width, img.height));
    c.width = img.width * s;
    c.height = img.height * s;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    img.close();
    const blob = await new Promise((resolve) => c.toBlob(resolve, 'image/webp', 0.85));
    if (!blob) throw Error('图片转换失败');
    const result = await api('media?name=' + encodeURIComponent(f.name), blob);
    setData((d) => ({ ...d, files: [result, ...d.files] }));
    notice('图片已上传，仅随选定稿件发布');
  }
  const media = (
    <div>
      <label>
        上传图片
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={run((e) => upload(e.target.files[0]))}
        />
      </label>
      <div className="gallery">
        {data?.files.map((f) => (
          <div key={f.path}>
            <img src={f.path} alt={f.name} />
            <small>{f.name}</small>
            {doc && (
              <div className="actions">
                <button
                  onClick={() => {
                    insert('\n\n![插图](' + f.path + ' "图注")\n\n');
                    pane('');
                  }}
                >
                  插入
                </button>
                <button
                  onClick={() => {
                    change({ cover: f.path });
                    pane('');
                  }}
                >
                  设为封面
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
  const input = (name, label, type = 'text') => (
    <label>
      {label}
      <input
        type={type}
        value={doc[name] ?? ''}
        onChange={(e) =>
          change({ [name]: type === 'number' ? Number(e.target.value) : e.target.value })
        }
      />
    </label>
  );
  const flag = (name, label) => (
    <label>
      <input
        type="checkbox"
        checked={!!doc[name]}
        onChange={(e) => change({ [name]: e.target.checked })}
      />
      {label}
    </label>
  );
  const preview = mode.includes('预览');
  const choose = (x) => {
    const prior = all.get(key(x));
    if (prior) open(clone(prior.data), prior.version);
    else open(clone(x));
  };
  const openTranslation = (x) => {
    const target = { ...x, lang: other(x.lang) };
    if (!all.has(key(target)) && !confirm('以当前内容为底稿创建关联译文？保存后才会出现在草稿中。'))
      return;
    choose(target);
  };
  const tabs = ['内容', '发布记录', '媒体库', '模板库', '示例管理'];
  return (
    <main className="studio">
      <dialog
        className="review"
        aria-labelledby="review-action"
        ref={reviewDialog}
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
        onClose={() => setReview(null)}
      >
        {review && (
          <>
            <small>
              {data.local ? '本地演练' : 'swjn2017USTC/mouseion · main'}
              {doc &&
                ' · ' +
                  (doc.lang === 'zh' ? '中文' : 'English') +
                  (doc.demo ? ' · 示例' : ' · 正式内容')}
            </small>
            <h2 id="review-action">{doc?.title || '示例管理'}</h2>
            <p>{review.title}</p>
            <div className="actions">
              <button disabled={busy} onClick={() => reviewDialog.current.close()}>
                取消
              </button>
              <button
                disabled={busy}
                className={review.action === 'publish' ? 'primary' : 'danger'}
                onClick={run(async () => {
                  try {
                    await queue(review.action, true);
                  } finally {
                    reviewDialog.current.close();
                  }
                })}
              >
                {busy ? '正在提交…' : '确认' + modes[review.action]}
              </button>
            </div>
          </>
        )}
      </dialog>
      <div className="bar">
        <div>
          <img width="26" src="/mark.svg" />
          <strong>Mouseion</strong>
          <span>编辑室</span>
        </div>
        {data && (
          <div>
            {data.local ? (
              <small>本地演练 · 不提交 GitHub</small>
            ) : (
              <a href={data.site + '/'} target="_blank" rel="noreferrer">
                查看网站 ↗
              </a>
            )}
            <button
              onClick={run(async () => {
                if (doc) await leave();
                await api('logout', {});
                location.reload();
              })}
            >
              退出
            </button>
          </div>
        )}
      </div>
      {err && (
        <div role="alert" className="notice error">
          {err}　<button onClick={run(refresh)}>重试连接</button>
        </div>
      )}
      {msg && (
        <div role="status" className="notice">
          {msg}
        </div>
      )}
      {!data ? (
        <h1>正在读取稿件…</h1>
      ) : doc ? (
        <>
          <div className="stage">
            <button onClick={run(leave)}>← 返回</button>
            <span>
              {names[doc.kind]}　{doc.lang === 'zh' ? '中文' : 'English'}　{saved}
            </span>
            <button onClick={() => download(doc, doc.id + '.json')}>下载</button>
            <button
              onClick={run(async () => {
                await save(true);
                versions(await api('history?slug=' + encodeURIComponent(key(doc))));
                pane('历史');
              })}
            >
              历史版本
            </button>
            <button onClick={run(() => save(true))}>保存草稿</button>
          </div>
          {panel === '历史' && (
            <div className="panel">
              <button onClick={() => pane('')}>关闭历史</button>
              {history.map((h) => (
                <details key={h.version}>
                  <summary>
                    v{h.version}　{dt(h.saved)}　{JSON.parse(h.data).title}
                  </summary>
                  <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.parse(h.data).body}</pre>
                  <button
                    onClick={() => {
                      change(JSON.parse(h.data));
                      pane('');
                      view('Markdown');
                    }}
                  >
                    恢复为新版本
                  </button>
                </details>
              ))}
            </div>
          )}
          <div className="grid">
            <div className="panel writer">
              <input
                className="title"
                aria-label="标题"
                placeholder="标题"
                value={doc.title}
                onChange={(e) => change({ title: e.target.value })}
              />
              <input
                aria-label="摘要"
                placeholder={doc.kind === 'settings' ? '站点副标题' : '摘要或副标题'}
                value={doc.subtitle || ''}
                onChange={(e) => change({ subtitle: e.target.value })}
              />
              <div className="actions">
                {['可视化', 'Markdown', '电脑预览', '手机预览'].map((m) => (
                  <button
                    className={mode === m ? 'chosen' : ''}
                    key={m}
                    onClick={() => {
                      if (m === '可视化' && guard(doc))
                        return warn('含自定义组件，请使用 Markdown 保留原文');
                      view(m);
                    }}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {!preview && (
                <div className="actions">
                  <button onClick={() => pane(panel ? '' : '图片')}>图片</button>
                  <button
                    onClick={() => {
                      const id = 'n' + Date.now().toString().slice(-6);
                      const note = prompt('脚注内容');
                      if (!note) return;
                      const t = source.current,
                        i = t?.selectionStart ?? doc.body.length;
                      change({
                        body:
                          doc.body.slice(0, i) +
                          '[^' +
                          id +
                          ']' +
                          doc.body.slice(i) +
                          '\n\n[^' +
                          id +
                          ']: ' +
                          note +
                          '\n',
                      });
                      view('Markdown');
                    }}
                  >
                    脚注
                  </button>
                  <button onClick={() => insert('\n\n$$\na^2+b^2=c^2\n$$\n\n')}>公式</button>
                  <button
                    onClick={() =>
                      insert('\n\n```mermaid\ngraph LR\n A[起点] --> B[终点]\n```\n\n')
                    }
                  >
                    图表
                  </button>
                </div>
              )}
              {panel === '图片' && media}
              {preview ? (
                <Preview x={doc} mobile={mode === '手机预览'} />
              ) : mode === '可视化' ? (
                <Visual value={doc.body} onChange={(body) => change({ body })} editor={editor} />
              ) : (
                <textarea
                  ref={source}
                  className="source"
                  aria-label="Markdown 正文"
                  value={doc.body}
                  onChange={(e) => change({ body: e.target.value })}
                />
              )}
            </div>
            <aside className="panel">
              <h2>发布设置</h2>
              {flag('demo', '演示内容（正式替换时取消）')}
              {doc.demo && <button onClick={() => change({ demo: false })}>转为正式内容</button>}
              {doc.kind === 'settings' ? (
                <>
                  {input('nav', '导航顺序（英文逗号分隔）')}
                  <p className="muted">{kinds.slice(1).join(', ')}</p>
                </>
              ) : (
                <>
                  {input('author', '署名 / 作者')}
                  {input('date', '日期', 'date')}
                  {input('url', '外部链接', 'url')}
                  {['writing', 'notes'].includes(doc.kind) && (
                    <>
                      {input('category', '分类')}
                      {input('tags', '标签（逗号分隔）')}
                    </>
                  )}
                  {doc.kind === 'writing' && (
                    <>
                      {input('series', '系列专栏')}
                      {input('order', '系列顺序', 'number')}
                      {flag('featured', '首页精选')}
                      {flag('pinned', '列表置顶')}
                      {flag('technical', '技术文章')}
                    </>
                  )}
                  <button onClick={() => pane('图片')}>选择封面</button>
                  {doc.cover && (
                    <>
                      <img className="cover" src={doc.cover} />
                      <button onClick={() => change({ cover: '' })}>移除封面</button>
                    </>
                  )}
                </>
              )}
              <hr />
              <label>
                预约时间 · {Intl.DateTimeFormat().resolvedOptions().timeZone}
                <input
                  type="datetime-local"
                  value={when}
                  onChange={(e) => schedule(e.target.value)}
                />
              </label>
              <div className="actions">
                <button disabled={busy} className="primary" onClick={run(() => queue('publish'))}>
                  {when ? '定时发布' : '立即发布'}
                </button>
                {live(doc) && (
                  <button className="danger" onClick={run(() => queue('withdraw'))}>
                    撤回公开版本
                  </button>
                )}
              </div>
              <small>到点后才会公开提交。上线需等待网站部署完成。</small>
            </aside>
          </div>
        </>
      ) : (
        <>
          <div className="line">
            <h1>编辑工作台</h1>
            <button onClick={run(refresh)}>刷新</button>
          </div>
          <div className="tabs">
            {tabs.map((t) => (
              <button
                className={page === t ? 'chosen' : ''}
                key={t}
                onClick={run(async () => {
                  setPage(t);
                  await refresh();
                })}
              >
                {t}
              </button>
            ))}
          </div>
          {page === '媒体库' ? (
            <section className="panel">{media}</section>
          ) : page === '发布记录' ? (
            <div className="panel">
              {!data.tasks.length && <p>还没有发布任务。</p>}
              {data.tasks.map((t) => (
                <div key={t.id} className="task">
                  <div>
                    <b>
                      {modes[t.mode]} · {all.get(t.slug)?.data.title || t.slug}
                    </b>
                    <small>
                      {dt(t.due)}　v{t.version}　{t.info}
                    </small>
                  </div>
                  <b>{status[t.state]}</b>
                  {t.state === 'waiting' && (
                    <>
                      <button onClick={run(() => task(t, 'move'))}>改期</button>
                      <button onClick={run(() => task(t, 'cancel'))}>取消</button>
                    </>
                  )}
                  {t.state === 'failed' && (
                    <button onClick={run(() => task(t, 'retry'))}>重试</button>
                  )}
                </div>
              ))}
            </div>
          ) : page === '示例管理' ? (
            <div className="panel">
              <h2>公开示例</h2>
              <p>清除仅影响下列公开示例。请先把真实内容转为正式稿并发布。模板库和私密稿件保留。</p>
              <div className="actions">
                <button onClick={() => download(data.catalog)}>导出当前内容</button>
                <button
                  onClick={run(async () => {
                    const copy = await api('backup');
                    if (copy) download(copy);
                    else notice('还没有历史备份');
                  })}
                >
                  下载上次发布前的备份
                </button>
                <button className="danger" disabled={busy} onClick={run(() => queue('clear'))}>
                  一键清除示例
                </button>
              </div>
              {data.catalog.items
                .filter((x) => x.demo)
                .map((x) => (
                  <p key={key(x)}>
                    {x.lang} · {names[x.kind]}　{x.title}
                  </p>
                ))}
            </div>
          ) : (
            <>
              <div className="tools2">
                <select aria-label="栏目" value={kind} onChange={(e) => setKind(e.target.value)}>
                  {kinds.map((k) => (
                    <option key={k} value={k}>
                      {names[k]}
                    </option>
                  ))}
                </select>
                {page === '内容' && (
                  <select
                    aria-label="状态"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="">全部状态</option>
                    {['草稿', '修订中', '已发布'].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                )}
                <input placeholder="按标题搜索" value={q} onChange={(e) => setQ(e.target.value)} />
                {page === '内容' && (
                  <>
                    <button className="primary" onClick={() => start(kind)}>
                      ＋ 新建中文
                    </button>
                    <button onClick={() => start(kind, 'en')}>＋ 新建英文</button>
                  </>
                )}
              </div>
              <div className="panel">
                {(page === '模板库' ? templates.items.map((x) => ({ data: x })) : [...all.values()])
                  .filter(
                    (d) =>
                      d.data.kind === kind &&
                      d.data.title.toLowerCase().includes(q.toLowerCase()) &&
                      (page === '模板库' || !filter || filter === entryStatus(d)),
                  )
                  .map((d) => {
                    const x = d.data;
                    return (
                      <div className="entry" key={key(x)}>
                        <span className="tags">
                          {x.lang === 'zh' ? '中文' : 'English'}
                          {x.demo && <span className="demo">示例</span>}
                        </span>
                        <div>
                          <b>{x.title}</b>
                          <small>
                            {page === '模板库' ? '模板' : entryStatus(d)}　{x.date}　{x.series}
                          </small>
                        </div>
                        <div className="actions">
                          {page === '模板库' ? (
                            <button onClick={() => start(x.kind, x.lang, x)}>使用模板</button>
                          ) : (
                            <>
                              <button onClick={() => choose(x)}>编辑</button>
                              <button onClick={() => openTranslation(x)}>
                                {x.lang === 'zh' ? '英文版' : '中文版'}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                <small>选择栏目查看内容。中英文版本通过同一条目的语言按钮关联。</small>
              </div>
            </>
          )}
        </>
      )}
    </main>
  );
}
createRoot(document.getElementById('app')).render(<Studio />);
