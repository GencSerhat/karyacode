import Button from '../Button/Button.jsx';
import GameCard from '../GameCard/GameCard.jsx';
import { useTranslation } from 'react-i18next';
import { getPagePath } from '../../app/routes.js';
import styles from './CategoryPage.module.css';

export default function CategoryPage({ category }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const title = t(`categories.${category.id}.title`);
  return (
    <div className={styles.page}>
      <div className={styles.intro}>
          <h1>{title}</h1>
          <p>{t(`categories.${category.id}.detail`)}</p>
      </div>
      <section className={styles.games} aria-label={t('common.categoryList', { title })}>
        {category.games.length > 0 ? (
          <div className={styles.grid}>{category.games.map((game) => <GameCard key={game.id} game={game} href={getPagePath({ type: 'game', categoryId: category.id, gameId: game.id }, language, import.meta.env.BASE_URL)} />)}</div>
        ) : (
          <div className={styles.empty}>
            <span className={styles.emptyIcon} aria-hidden="true">✦</span>
            <h3>{t('common.emptyTitle')}</h3>
            <p>{t('common.emptyBody')}</p>
            <Button href={getPagePath({ type: 'home' }, language, import.meta.env.BASE_URL)} variant="secondary">{t('common.backCategories')} <span aria-hidden="true">↗</span></Button>
          </div>
        )}
      </section>
    </div>
  );
}
