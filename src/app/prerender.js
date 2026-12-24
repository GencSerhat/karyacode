import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { getPagePath, getPages, languages } from './routes.js';
import { brand } from '../config/brand.js';
import { createSitemap } from './sitemap.js';

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export function prerender() {
  let config;
  return {
    name: 'prerender-pages',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      if (config.build.ssr) return;
      const directory = await mkdtemp(join(config.root, 'node_modules', '.karyacode-prerender-'));
      try {
        await build({
          configFile: false,
          root: config.root,
          base: config.base,
          plugins: [react()],
          logLevel: 'warn',
          build: { ssr: join(config.root, 'src/entry-server.jsx'), outDir: directory, emptyOutDir: false },
        });
        const { renderPage } = await import(pathToFileURL(join(directory, 'entry-server.js')).href);
        const output = config.build.outDir;
        const template = await readFile(join(output, 'index.html'), 'utf8');
        const year = new Date().getFullYear();
        const paths = new Set();
        const pages = languages.flatMap((language) => getPages().map((page) => ({ ...page, language })));

        async function writePage(page, file) {
          const rendered = renderPage(page, year);
          const seoTags = rendered.noindex
            ? ['<meta name="robots" content="noindex" />']
            : [
              `<link rel="canonical" href="${escapeHtml(rendered.canonical)}" />`,
              ...rendered.alternates.map(({ language, href }) => `<link rel="alternate" hreflang="${escapeHtml(language)}" href="${escapeHtml(href)}" />`),
            ];
          const html = template
            .replace('<html lang="tr">', `<html lang="${page.language}">`)
            .replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(rendered.title)}</title>`)
            .replace(/(<meta name="description" content=")[^"]*(")/, (_, start, end) => `${start}${escapeHtml(rendered.description)}${end}`)
            .replace(/(<meta property="og:title" content=")[^"]*(")/, (_, start, end) => `${start}${escapeHtml(rendered.title)}${end}`)
            .replace(/(<meta property="og:description" content=")[^"]*(")/, (_, start, end) => `${start}${escapeHtml(rendered.description)}${end}`)
            .replace('  </head>', () => `${seoTags.map((tag) => `    ${tag}\n`).join('')}  </head>`)
            .replace('<div id="root"></div>', () => `<div id="root" data-year="${year}">${rendered.body}</div>`);
          await mkdir(join(output, file, '..'), { recursive: true });
          await writeFile(join(output, file), html);
        }

        for (const page of pages) {
          const path = getPagePath(page, page.language);
          if (!/^\/(?:[a-z0-9-]+\/)+$/.test(path) || paths.has(path)) throw new Error(`Invalid or duplicate page path: ${path}`);
          paths.add(path);
          await writePage(page, `${path.slice(1)}index.html`);
        }
        await writePage({ type: 'notFound', language: 'tr' }, '404.html');
        await writePage({ type: 'home', language: 'tr' }, 'index.html');
        await writeFile(join(output, 'sitemap.xml'), createSitemap(pages), 'utf8');
        if (config.base === '/') {
          await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${brand.origin}/sitemap.xml\n`, 'utf8');
        }
        console.log(`Prerendered ${pages.length} localized pages, root and 404.`);
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    },
  };
}
