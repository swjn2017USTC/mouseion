import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
mkdirSync('press-public/vendor', { recursive: true });
cpSync('node_modules/vditor/dist/js/mermaid/mermaid.min.js', 'press-public/vendor/mermaid.min.js');
if (process.argv.includes('--reader')) process.exit(0);
const out = 'studio/out';
mkdirSync(out, { recursive: true });
cpSync('node_modules/vditor/dist', out + '/vendor/dist', {
  recursive: true,
  filter: (file) => !file.includes('/mathjax/') && !file.endsWith('.ts'),
});
cpSync('node_modules/katex/dist', out + '/math', { recursive: true });
cpSync('press-public/mark.svg', out + '/mark.svg');
for (const f of ['reader.css', '../../src/styles/_colors.css'])
  cpSync('src/press/' + f, out + '/' + f.split('/').pop());
cpSync('studio/style.css', out + '/style.css');
await build({
  entryPoints: ['studio/app.jsx'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: out + '/app.js',
  define: { 'process.env.NODE_ENV': '"production"' },
});
const frame = (body) =>
  `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mouseion · 编辑室</title><link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/_colors.css"><link rel="stylesheet" href="/reader.css"><link rel="stylesheet" href="/vendor/dist/index.css"><link rel="stylesheet" href="/math/katex.min.css"><link rel="stylesheet" href="/style.css"></head><body>${body}</body></html>`;
writeFileSync(
  out + '/index.html',
  frame(
    '<div id="app"></div><script src="/vendor/dist/js/icons/ant.js"></script><script src="/vendor/dist/index.min.js"></script><script type="module" src="/app.js"></script>',
  ),
);
writeFileSync(
  out + '/signin.html',
  frame(
    '<main class="login"><img src="/mark.svg" width="48" alt=""><h1>Mouseion</h1><p>个人学刊 · 站主编辑室</p><a class="primary" href="/login">使用 GitHub 登录　→</a></main>',
  ).replaceAll(/<link rel="stylesheet" href="\/(?:vendor|math)\/[^"]+">/g, ''),
);
