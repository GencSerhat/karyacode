import Button from '../../../../components/Button/Button.jsx';
import CoverImage from '../../../../components/CoverImage/CoverImage.jsx';
import { heroImage } from '../../data.js';
import { useTranslation } from 'react-i18next';
import styles from './Hero.module.css';

export default function Hero() {
  const { t } = useTranslation();
  function showCategories() {
    document.getElementById('categories')?.scrollIntoView();
  }

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <span className={styles.sparkleOne} aria-hidden="true">✦</span>
      <span className={styles.sparkleTwo} aria-hidden="true">✧</span>
      <div className={styles.copy}>
        <h1 id="hero-heading">{t('home.heading')} <span>{t('home.accent')}</span></h1>
        <p>{t('home.intro')}</p>
        <div className={styles.actions}><Button onClick={showCategories}>{t('home.action')} <span aria-hidden="true">↗</span></Button></div>
      </div>
      <div className={styles.visual}>
        <CoverImage src={heroImage} className={styles.image} />
      </div>
    </section>
  );
}
