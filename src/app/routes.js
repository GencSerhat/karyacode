import { categories } from './categories.js';

export const navigation = [
  { path: '#/', label: 'Anasayfa' },
  ...categories.map(({ path, title }) => ({ path, label: title })),
  { path: '#/about', label: 'Hakkımızda' },
];

const routes = new Set(['/', ...categories.map(({ path }) => path.slice(1)), '/about', '/game']);

export function getRoute(hash) {
  const path = hash === '' || hash === '#' ? '/' : hash.slice(1);
  if (routes.has(path)) return path;
  const gamePath = /^\/game\/([^/]+)\/([^/]+)$/.exec(path);
  if (gamePath && categories.some((category) => category.id === gamePath[1] && category.games.some((game) => game.id === gamePath[2]))) return path;
  return null;
}

export const languages = ['tr', 'en'];

export function getPathLanguage(pathname, base = '/') {
  if (!pathname.startsWith(base)) return null;
  const language = pathname.slice(base.length).split('/')[0];
  return languages.includes(language) ? language : null;
}

function validSlug(slug) {
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Invalid page slug: ${slug}`);
  }
  return slug;
}

export function getPagePath(page, language, base = '/') {
  if (!languages.includes(language)) throw new Error(`Unsupported language: ${language}`);
  const prefix = `${base}${language}/`;
  if (page.type === 'home') return prefix;
  if (page.type === 'about') return `${prefix}${language === 'tr' ? 'hakkimizda' : 'about'}/`;
  const category = categories.find((item) => item.id === page.categoryId);
  if (!category) throw new Error(`Unknown category: ${page.categoryId}`);
  if (page.type === 'category') return `${prefix}${validSlug(category.slugs?.[language])}/`;
  if (page.type === 'game') {
    const game = category.games.find((item) => item.id === page.gameId);
    if (!game) throw new Error(`Unknown game: ${page.gameId}`);
    return `${prefix}${language === 'tr' ? 'oyunlar' : 'games'}/${validSlug(game.slugs?.[language])}/`;
  }
  throw new Error(`Unknown page type: ${page.type}`);
}

export function getPages() {
  return [
    { type: 'home' },
    ...categories.map(({ id }) => ({ type: 'category', categoryId: id })),
    { type: 'about' },
    ...categories.flatMap(({ id, games }) => games.map((game) => ({ type: 'game', categoryId: id, gameId: game.id }))),
  ];
}

export function resolvePage(pathname, base = '/') {
  if (pathname === base || pathname === base.slice(0, -1)) return { type: 'home', language: 'tr' };
  for (const language of languages) {
    for (const page of getPages()) {
      const path = getPagePath(page, language, base);
      if (pathname === path || pathname === path.slice(0, -1)) return { ...page, language };
    }
  }
  return { type: 'notFound', language: 'tr' };
}

export function legacyPage(hash) {
  const route = getRoute(hash);
  if (route === '/' || route === '/game') return { type: 'home' };
  if (route === '/about') return { type: 'about' };
  if (route?.startsWith('/game/')) {
    const [, , categoryId, gameId] = route.split('/');
    return { type: 'game', categoryId, gameId };
  }
  const category = categories.find((item) => item.path === `#${route}`);
  return category ? { type: 'category', categoryId: category.id } : null;
}
