import CoverImage from '../CoverImage/CoverImage.jsx';
import { useTranslation } from 'react-i18next';
import styles from './GameCard.module.css';

export default function GameCard({ game, href }) {
  const { t, i18n } = useTranslation();
  return (
    <article>
    <a className={styles.card} href={href || game.href}>
      <CoverImage src={game.images?.[i18n.resolvedLanguage] || game.image} className={styles.cover} fallback={game.imageFallback} />
      <div className={styles.content}>
        <h3>{t(`games.${game.id}.title`)}</h3>
        <p>{t(`games.${game.id}.description`)}</p>
        <div className={styles.details}>
          {game.level && <span>{t(`games.${game.id}.level`)}</span>}
        </div>
        <span className={styles.play}>{t('common.play')} <span aria-hidden="true">→</span></span>
      </div>
    </a>
    </article>
  );
}
