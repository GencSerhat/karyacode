import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './CoverImage.module.css';

export default function CoverImage({ src, className = '', fallback }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const { t } = useTranslation();
  return (
    <div className={`${styles.cover} ${className}`}>
      {src && failedSrc !== src
        ? <img src={`${import.meta.env.BASE_URL}${src}`} alt="" onError={() => { console.error(`Görsel yüklenemedi: ${src}`); setFailedSrc(src); }} />
        : <span className={styles.error}>{fallback || t('common.imageError')}</span>}
    </div>
  );
}
