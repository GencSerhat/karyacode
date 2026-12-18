import { categories } from '../../app/categories.js';
import CategoryCard from '../../components/CategoryCard/CategoryCard.jsx';
import Hero from './components/Hero/Hero.jsx';
import { useTranslation } from 'react-i18next';
import styles from './Home.module.css';

export default function Home() {
  const { t } = useTranslation();
  return (
    <div className={styles.home}>
      <Hero />
      <section id="categories" className={styles.categories} aria-labelledby="categories-heading">
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="categories-heading">{t('home.categories')} <span aria-hidden="true">✦</span></h2>
          </div>
        </div>
        <div className={styles.grid}>{categories.map((category) => <CategoryCard key={category.id} category={category} />)}</div>
      </section>
    </div>
  );
}
