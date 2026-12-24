import { brand } from '../config/brand.js';
import { getPagePath, languages } from './routes.js';

export function getSeoMetadata(page) {
  if (page.type === 'notFound') return { canonical: null, alternates: [], noindex: true };

  const url = (language) => new URL(getPagePath(page, language), brand.origin).href;
  const alternates = languages.map((language) => ({ language, href: url(language) }));
  if (page.type === 'home') alternates.push({ language: 'x-default', href: url('tr') });
  return { canonical: url(page.language), alternates, noindex: false };
}

export function getMetadata(page, t) {
  let title = '';
  let description = t('meta.description');
  if (page.type === 'category') {
    title = t(`categories.${page.categoryId}.title`);
    description = t(`categories.${page.categoryId}.detail`);
  } else if (page.type === 'game') {
    title = t(`games.${page.gameId}.title`);
    description = t(`games.${page.gameId}.description`);
  } else if (page.type === 'about') {
    title = t('navigation.about');
    description = t('about.intro');
  } else if (page.type === 'notFound') {
    title = t('common.notFound');
  }
  return { title: title ? `${title} | ${brand.name}` : brand.name, description, ...getSeoMetadata(page) };
}
