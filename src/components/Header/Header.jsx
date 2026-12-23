import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getPagePath } from '../../app/routes.js';
import { categories } from '../../app/categories.js';
import { saveLanguage } from '../../i18n/index.js';
import Brand from '../Brand/Brand.jsx';
import styles from './Header.module.css';

export default function Header({ page }) {
  const [open, setOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const links = [
    { type: 'home', label: t('navigation.home') },
    ...categories.map(({ id }) => ({ type: 'category', categoryId: id, label: t(`categories.${id}.title`) })),
    { type: 'about', label: t('navigation.about') },
  ];

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Brand />
        <button className={styles.menuButton} type="button" aria-label={t(open ? 'navigation.close' : 'navigation.open')} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
        <nav id="main-navigation" className={`${styles.nav} ${open ? styles.open : ''}`} aria-label={t('navigation.main')}>
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.categoryId || link.type}>
                <a className={page.type === link.type && page.categoryId === link.categoryId ? styles.active : ''} aria-current={page.type === link.type && page.categoryId === link.categoryId ? 'page' : undefined} href={getPagePath(link, i18n.resolvedLanguage, import.meta.env.BASE_URL)} onClick={() => setOpen(false)}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.language} role="group" aria-label={t('navigation.language')}>
          {['tr', 'en'].map((language) => <a key={language} lang={language} aria-current={i18n.resolvedLanguage === language ? 'page' : undefined} href={getPagePath(page.type === 'notFound' ? { type: 'home' } : page, language, import.meta.env.BASE_URL)} onClick={() => saveLanguage(language)}>{language.toUpperCase()}</a>)}
        </div>
      </div>
    </header>
  );
}
