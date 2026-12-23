import Button from '../../components/Button/Button.jsx';
import { useTranslation } from 'react-i18next';
import { getPagePath } from '../../app/routes.js';
import styles from './About.module.css';

export default function About() {
  const { t, i18n } = useTranslation();
  return (
    <section className={styles.about}>
      <span className={styles.eyebrow}>{t('about.eyebrow')}</span>
      <h1>{t('about.heading')}<br /><span>{t('about.accent')}</span></h1>
      <p>{t('about.intro')}</p>
      <p>{t('about.mission')}</p>
      <Button href={getPagePath({ type: 'home' }, i18n.resolvedLanguage, import.meta.env.BASE_URL)}>{t('about.action')} <span aria-hidden="true">↗</span></Button>
    </section>
  );
}
