import { brand } from '../config/brand.js';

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
  return { title: title ? `${title} | ${brand.name}` : brand.name, description };
}
