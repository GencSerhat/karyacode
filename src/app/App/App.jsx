import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import Home from '../../features/Home/Home.jsx';
import Mouse from '../../features/Mouse/Mouse.jsx';
import Keyboard from '../../features/Keyboard/Keyboard.jsx';
import Coding from '../../features/Coding/Coding.jsx';
import GamePlayer from '../../features/GamePlayer/GamePlayer.jsx';
import About from '../../features/About/About.jsx';
import CategoryPage from '../../components/CategoryPage/CategoryPage.jsx';
import { categories } from '../categories.js';
import { getRoute } from '../routes.js';
import { brand } from '../../config/brand.js';
import styles from './App.module.css';

const pages = {
  '/': Home,
  '/mouse': Mouse,
  '/keyboard': Keyboard,
  '/coding': Coding,
  '/game': GamePlayer,
  '/about': About,
};

export default function App() {
  const [route, setRoute] = useState(() => getRoute(window.location.hash));
  const { t, i18n } = useTranslation();

  useEffect(() => {
    function updateRoute() {
      setRoute(getRoute(window.location.hash));
      window.scrollTo(0, 0);
    }

    window.addEventListener('hashchange', updateRoute);
    return () => window.removeEventListener('hashchange', updateRoute);
  }, []);

  const Page = route === null ? null : pages[route] || (route.startsWith('/game/') ? GamePlayer : null);
  const category = categories.find((item) => item.path === `#${route}`);

  useEffect(() => {
    const gameId = route?.startsWith('/game/') ? route.split('/')[3] : null;
    const title = gameId ? t(`games.${gameId}.title`) : category ? t(`categories.${category.id}.title`) : route === '/about' ? t('navigation.about') : route === null ? t('common.notFound') : '';
    document.documentElement.lang = i18n.resolvedLanguage;
    document.title = title ? `${title} | ${brand.name}` : brand.name;
    const description = t('meta.description');
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  }, [route, category, t, i18n.resolvedLanguage]);

  if (route === '/game' || route?.startsWith('/game/')) {
    return <GamePlayer key={route} />;
  }

  return (
    <div className={styles.app}>
      <Header route={route} />
      <main className={styles.main}>
        {Page ? <Page /> : category ? <CategoryPage category={category} /> : <div className={styles.notFound}><h1>{t('common.notFound')}</h1><p>{t('common.notFoundBody')} <a href="#/">{t('common.backHome')}</a>.</p></div>}
      </main>
      <Footer />
    </div>
  );
}
