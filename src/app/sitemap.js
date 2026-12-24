import { getSeoMetadata } from './metadata.js';
import { getPages, languages } from './routes.js';

function escapeXml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[character]);
}

export function createSitemap(pages = languages.flatMap((language) => getPages().map((page) => ({ ...page, language })))) {
  const entries = pages.map((page) => {
    const { canonical, alternates } = getSeoMetadata(page);
    if (!canonical) throw new Error('Cannot add a non-canonical page to the sitemap');
    return [
      '  <url>',
      `    <loc>${escapeXml(canonical)}</loc>`,
      ...alternates.map(({ language, href }) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(language)}" href="${escapeXml(href)}" />`),
      '  </url>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}
