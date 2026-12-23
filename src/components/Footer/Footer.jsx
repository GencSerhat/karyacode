import { categories } from '../../app/categories.js';
import { brand } from '../../config/brand.js';
import { useTranslation } from 'react-i18next';
import { getPagePath } from '../../app/routes.js';
import Brand from '../Brand/Brand.jsx';
import styles from './Footer.module.css';

export default function Footer({ year }) {
  const { t, i18n } = useTranslation();
  const path = (page) => getPagePath(page, i18n.resolvedLanguage, import.meta.env.BASE_URL);
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.intro}>
            <Brand />
            <p>{t('footer.line1')}<br />{t('footer.line2')}</p>
          </div>
          <div>
            <h2>{t('footer.explore')}</h2>
            <ul>{categories.map(({ id }) => <li key={id}><a href={path({ type: 'category', categoryId: id })}>{t(`categories.${id}.title`)}</a></li>)}</ul>
          </div>
          <div>
            <h2>{brand.name}</h2>
            <ul><li><a href={path({ type: 'about' })}>{t('navigation.about')}</a></li><li><a href={path({ type: 'home' })}>{t('navigation.home')}</a></li></ul>
          </div>
        </div>
        <div className={styles.bottom}><span>© {year} {brand.name}</span><span>{t('footer.tagline')}</span></div>
      </div>
    </footer>
  );
}
