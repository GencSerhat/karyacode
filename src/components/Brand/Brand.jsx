import { brand } from '../../config/brand.js';
import { useTranslation } from 'react-i18next';
import { getPagePath } from '../../app/routes.js';
import styles from './Brand.module.css';

export default function Brand() {
  const name = brand.name;
  const { t, i18n } = useTranslation();
  return (
    <a className={styles.brand} href={getPagePath({ type: 'home' }, i18n.resolvedLanguage, import.meta.env.BASE_URL)} aria-label={t('common.homeLink')}>
      <span className={styles.mark} aria-hidden="true"><span /></span>
      <span>{name.slice(0, brand.logoAccentStart)}<span className={styles.nova}>{name.slice(brand.logoAccentStart)}</span><span className={styles.dot}>.</span></span>
    </a>
  );
}
