// Pinned to 7.2.0 (7.2.1 breaks Shiki in mdx blocks) — bump with astro.
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import partytown from '@astrojs/partytown';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import Icons from 'unplugin-icons/vite';

/**
 * Remark plugin: rewrite root-relative src/href inside raw HTML blocks in .md files.
 * Markdown raw HTML (e.g. <img src="/assets/...">) stays as mdast 'html' nodes and
 * is never parsed into hast elements — string replacement is the only reliable path.
 */
function remarkBasePaths() {
  const base = (process.env.ASTRO_BASE ?? '').replace(/\/$/, '');
  if (!base) return (tree) => tree;

  // Match src="/" or href="/" but not src="//" (protocol-relative)
  const re = /((?:src|href)=")\/(?!\/)/g;

  function walk(node) {
    if (node.type === 'html' && typeof node.value === 'string') {
      node.value = node.value.replace(re, `$1${base}/`);
    }
    node.children?.forEach(walk);
  }

  return (tree) => walk(tree);
}

/**
 * Rehype plugin: rewrite root-relative src/href on hast element nodes.
 * Handles standard markdown images (![](/)  → <img src="/">) and MDX JSX elements
 * after remark-rehype converts them to hast.
 */
function rehypeBasePaths() {
  const base = (process.env.ASTRO_BASE ?? '').replace(/\/$/, '');
  if (!base) return (tree) => tree;

  function walk(node) {
    if (node.type === 'element') {
      const src = node.properties?.src;
      if (typeof src === 'string' && src.startsWith('/') && !src.startsWith('//')) {
        node.properties.src = `${base}${src}`;
      }
      const href = node.properties?.href;
      if (typeof href === 'string' && href.startsWith('/') && !href.startsWith('//')) {
        node.properties.href = `${base}${href}`;
      }
    }
    node.children?.forEach(walk);
  }

  return (tree) => walk(tree);
}

/**
 * Rehype plugin: drop the Writing `layout` frontmatter key before it reaches @astrojs/mdx.
 *
 * `layout` is our post-layout switch (`essay` | `distill` — see `src/config/writing.ts` and
 * `src/content.config.ts`), but @astrojs/mdx treats any truthy `frontmatter.layout` in a `.mdx`
 * file as the path of a layout component and emits
 * `import __astro_layout_component__ from "<value>"`, which fails the build for a non-path
 * value such as `distill`.
 *
 * The content loader has already parsed and Zod-validated the real frontmatter into the
 * collection entry, so removing the key from the render-time frontmatter export loses nothing.
 * Only the two known layout tokens are stripped, and only for `.mdx`, so a genuine MDX layout
 * path (e.g. `layout: ../layouts/Foo.astro`) keeps working.
 */
function rehypeStripWritingLayout() {
  const LAYOUT_TOKENS = new Set(['essay', 'distill']);
  return (tree, file) => {
    const frontmatter = file.data?.astro?.frontmatter;
    if (!frontmatter || !String(file.path).endsWith('.mdx')) return;
    if (LAYOUT_TOKENS.has(frontmatter.layout)) {
      delete frontmatter.layout;
    }
  };
}

/**
 * Rehype plugin: give local content images their intrinsic size.
 *
 * Markdown images point at `public/` (e.g. `![x](/assets/img/1.jpg)`), so Astro's image pipeline
 * never sees them and they render without `width`/`height` — every one of them is a layout shift
 * waiting to happen. This resolves each local path on disk, reads its real dimensions with sharp
 * (already a dependency for OG images) and adds `width`, `height`, `loading="lazy"` and
 * `decoding="async"`.
 *
 * Markdown images (`![]()`), MDX `<Figure>` (via its own props) and hand-written `<img>` tags in
 * Markdown are all covered: element nodes are patched directly, and raw-HTML nodes — which Markdown
 * passes through as strings — are patched by rewriting their `<img>` tags.
 *
 * Remote images, data URLs and anything missing from `public/` are left untouched, and a failure
 * to read a file is not allowed to break the build.
 */
/**
 * Image dimensions, in two halves because Markdown and Markdown-in-MDX disagree about where
 * plain `<img>` markup lives:
 *
 * - `remarkLocalImageDimensions` patches hand-written `<img>` tags, which Markdown carries as
 *   `html` nodes (strings) and which never reach rehype as elements.
 * - `rehypeLocalImageDimensions` patches ordinary Markdown images (`![]()`), which arrive as
 *   `element` nodes.
 *
 * Both resolve the file against `public/`, read its real dimensions with sharp (already a
 * dependency for OG images) and add `width`, `height`, `loading="lazy"` and `decoding="async"`,
 * so content images reserve their space instead of shifting the page as they load (spec §25).
 *
 * Remote images, data URLs and anything missing from `public/` are left untouched, and a failure
 * to read a file is never allowed to break the build.
 */
function localImageSizes() {
  const base = (process.env.ASTRO_BASE ?? '').replace(/\/$/, '');
  const publicDir = new URL('./public/', import.meta.url);
  const sizes = new Map();

  return async (src) => {
    if (typeof src !== 'string' || !src.startsWith('/')) return undefined;
    // These plugins run after the base-path plugins, so undo any base prefix before resolving.
    if (base && src.startsWith(`${base}/`)) src = src.slice(base.length);
    if (sizes.has(src)) return sizes.get(src);

    let size;
    try {
      const { default: sharp } = await import('sharp');
      const meta = await sharp(new URL(src.slice(1), publicDir).pathname).metadata();
      if (meta.width && meta.height) size = { width: meta.width, height: meta.height };
    } catch {
      // Not a local file (or unreadable): leave the image exactly as authored.
    }
    sizes.set(src, size);
    return size;
  };
}

/** Inject the resolved size (and loading hints) into one `<img ...>` tag. */
function tagWithSize(html, src, size) {
  const escaped = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return html.replace(
    new RegExp(`(<img\\b[^>]*?\\ssrc="${escaped}")([^>]*)>`, 'g'),
    (match, head, rest) =>
      /\swidth=/.test(rest) && /\sheight=/.test(rest)
        ? match
        : `${head} width="${size.width}" height="${size.height}" loading="lazy" decoding="async"${rest}>`,
  );
}

function remarkLocalImageDimensions() {
  const sizeOf = localImageSizes();

  return async (tree) => {
    const nodes = [];
    const walk = (node) => {
      if (node.type === 'html' && typeof node.value === 'string' && node.value.includes('<img')) {
        nodes.push(node);
      }
      node.children?.forEach(walk);
    };
    walk(tree);

    await Promise.all(
      nodes.map(async (node) => {
        let html = node.value;
        const srcs = [...html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi)].map((m) => m[1]);
        for (const src of srcs) {
          const size = await sizeOf(src);
          if (size) html = tagWithSize(html, src, size);
        }
        node.value = html;
      }),
    );

    return tree;
  };
}

function rehypeLocalImageDimensions() {
  const sizeOf = localImageSizes();

  return async (tree) => {
    const elements = [];
    const walk = (node) => {
      if (node.type === 'element' && node.tagName === 'img') elements.push(node);
      node.children?.forEach(walk);
    };
    walk(tree);

    await Promise.all(
      elements.map(async (node) => {
        if (node.properties?.width && node.properties?.height) return;
        const size = await sizeOf(node.properties?.src);
        if (!size) return;
        node.properties.width = size.width;
        node.properties.height = size.height;
        node.properties.loading ??= 'lazy';
        node.properties.decoding ??= 'async';
      }),
    );

    return tree;
  };
}

// https://astro.build/config
//
// Deployment config is env-first:
// - local development: copy `.env.example` to `.env`
// - GitHub Pages: set repository variables `ASTRO_SITE` and `ASTRO_BASE`
//
// `src/config/site.ts` consumes the resolved Astro values via
// `import.meta.env.SITE` and `import.meta.env.BASE_URL`; it is not the
// source of truth for deployment URLs.
export default defineConfig({
  srcDir: './src/press',
  publicDir: './press-public',
  site: process.env.ASTRO_SITE ?? 'https://swjn2017ustc.github.io', // override via ASTRO_SITE env var or edit directly
  base: process.env.ASTRO_BASE ?? '/mouseion', // override via ASTRO_BASE env var or set '/repo-name' for project pages
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  image: {
    // Allow Astro's <Image> component to optimise images from these remote domains.
    // Used for book covers (Open Library) and GitHub stats cards.
    domains: [
      'covers.openlibrary.org',
      'github-readme-stats.vercel.app',
      'github-profile-trophy.vercel.app',
    ],
  },
  integrations: [
    react(),
    mdx(),
    partytown({
      config: {
        forward: ['dataLayer.push'],
      },
    }),
  ],
  vite: {
    // Icons are provided by unplugin-icons: each icon is a static
    // `~icons/<collection>/<name>` import compiled to a zero-JS inline SVG.
    // An unknown icon name fails the build (unresolved import) instead of a
    // silent warning, so there is no hand-maintained include list to drift.
    plugins: [tailwindcss(), Icons({ compiler: 'astro' })],
    resolve: {
      alias: {
        '@components': '/src/components',
        '@layouts': '/src/layouts',
        '@styles': '/src/styles',
        '@assets': '/src/assets',
        '@config': '/src/config',
        '@utils': '/src/utils',
        '@content': '/src/content',
        '@data': '/src/data',
      },
    },
    build: {
      rollupOptions: {
        output: {
          // Shorter, readable asset paths (e.g. _s/abc123.js instead of _astro/abc123.js)
          assetFileNames: '_s/[hash][extname]',
          chunkFileNames: '_s/[hash].js',
          entryFileNames: '_s/[hash].js',
        },
      },
    },
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkBasePaths, remarkLocalImageDimensions],
      rehypePlugins: [
        [rehypeKatex, { strict: false }],
        [
          rehypeExternalLinks,
          {
            target: '_blank',
            rel: ['noopener', 'noreferrer'],
          },
        ],
        rehypeBasePaths,
        rehypeStripWritingLayout,
        rehypeLocalImageDimensions,
      ],
    }),
    syntaxHighlight: 'shiki',
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
});
