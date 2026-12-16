import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { navigation } from '../../app/routes.js';
import Brand from '../Brand/Brand.jsx';
import styles from './Header.module.css';

export default function Header({ route }) {
  const [open, setOpen] = useState(false);
  const { t, i18n } = useTranslation();

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Brand />
        <button className={styles.menuButton} type="button" aria-label={t(open ? 'navigation.close' : 'navigation.open')} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
        <nav id="main-navigation" className={`${styles.nav} ${open ? styles.open : ''}`} aria-label={t('navigation.main')}>
          <ul className={styles.links}>
            {navigation.map(({ path }) => (
              <li key={path}>
                <a className={route === path.slice(1) ? styles.active : ''} aria-current={route === path.slice(1) ? 'page' : undefined} href={path} onClick={() => setOpen(false)}>{path === '#/' ? t('navigation.home') : path === '#/about' ? t('navigation.about') : t(`categories.${path.slice(2)}.title`)}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.language} role="group" aria-label={t('navigation.language')}>
          {['tr', 'en'].map((language) => <button key={language} type="button" lang={language} aria-pressed={i18n.resolvedLanguage === language} onClick={() => i18n.changeLanguage(language)}>{language.toUpperCase()}</button>)}
        </div>
      </div>
    </header>
  );
}
