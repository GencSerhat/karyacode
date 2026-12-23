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
import { getPagePath, getPathLanguage } from '../routes.js';
import { getMetadata } from '../metadata.js';
import styles from './App.module.css';

const categoryPages = { mouse: Mouse, keyboard: Keyboard, coding: Coding };

export default function App({ page, initialYear }) {
  const [year, setYear] = useState(initialYear);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    if (page.type !== 'notFound') return;
    const language = getPathLanguage(window.location.pathname, import.meta.env.BASE_URL);
    if (language && language !== i18n.resolvedLanguage) i18n.changeLanguage(language);
  }, [page.type, i18n]);

  const category = categories.find((item) => item.id === page.categoryId);
  const Page = page.type === 'home' ? Home : page.type === 'about' ? About : page.type === 'category' ? categoryPages[page.categoryId] : null;

  useEffect(() => {
    const { title, description } = getMetadata(page, t);
    document.documentElement.lang = i18n.resolvedLanguage;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
  }, [page, t, i18n.resolvedLanguage]);

  if (page.type === 'game') {
    return <GamePlayer categoryId={page.categoryId} gameId={page.gameId} />;
  }

  return (
    <div className={styles.app}>
      <Header page={page} />
      <main className={styles.main}>
        {Page ? <Page /> : category ? <CategoryPage category={category} /> : <div className={styles.notFound}><h1>{t('common.notFound')}</h1><p>{t('common.notFoundBody')} <a href={getPagePath({ type: 'home' }, i18n.resolvedLanguage, import.meta.env.BASE_URL)}>{t('common.backHome')}</a>.</p></div>}
      </main>
      <Footer year={year} />
    </div>
  );
}
