import CategoryArtwork from '../CategoryArtwork/CategoryArtwork.jsx';
import { useTranslation } from 'react-i18next';
import { getPagePath } from '../../app/routes.js';
import styles from './CategoryCard.module.css';

export default function CategoryCard({ category }) {
  const { t, i18n } = useTranslation();
  return (
    <a className={`${styles.card} ${styles[category.id] || ''}`} href={getPagePath({ type: 'category', categoryId: category.id }, i18n.resolvedLanguage, import.meta.env.BASE_URL)}>
      <CategoryArtwork image={category.image} />
      <div className={styles.content}>
        <div className={styles.heading}><h3>{t(`categories.${category.id}.title`)}</h3></div>
        <p>{t(`categories.${category.id}.description`)}</p>
        <span className={styles.action}>{t('common.explore')} <span aria-hidden="true">↗</span></span>
      </div>
    </a>
  );
}
