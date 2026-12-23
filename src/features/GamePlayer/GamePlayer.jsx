import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { categories } from '../../app/categories.js';
import { getPagePath } from '../../app/routes.js';
import { saveLanguage } from '../../i18n/index.js';
import styles from './GamePlayer.module.css';

export default function GamePlayer({ categoryId, gameId }) {
  const { t, i18n } = useTranslation();
  const layoutRef = useRef(null);
  const frameRef = useRef(null);
  const [fullscreenError, setFullscreenError] = useState('');
  const category = categories.find((item) => item.id === categoryId);
  const game = category?.games.find((item) => item.id === gameId);

  function focusGame() {
    frameRef.current?.focus();
    frameRef.current?.contentWindow?.focus();
  }

  useEffect(() => {
    if (categoryId !== 'keyboard') return undefined;
    if (frameRef.current?.contentDocument?.readyState === 'complete') focusGame();
    function restoreFocus() {
      frameRef.current?.focus();
      frameRef.current?.contentWindow?.focus();
    }
    document.addEventListener('fullscreenchange', restoreFocus);
    return () => document.removeEventListener('fullscreenchange', restoreFocus);
  }, [categoryId]);

  async function toggleFullscreen() {
    setFullscreenError('');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await layoutRef.current.requestFullscreen();
      if (categoryId === 'keyboard') focusGame();
    } catch {
      setFullscreenError('player.fullscreenError');
    }
  }

  function restart() {
    if (frameRef.current) frameRef.current.src = frameRef.current.src;
  }

  if (!game) {
    return <main className={styles.empty}><h1>{t('player.empty')}</h1><a href={getPagePath({ type: 'home' }, i18n.resolvedLanguage, import.meta.env.BASE_URL)}>{t('player.back')}</a></main>;
  }

  return (
    <main className={styles.layout} ref={layoutRef}>
      <div className={styles.toolbar}>
        <a className={styles.back} href={getPagePath({ type: 'category', categoryId }, i18n.resolvedLanguage, import.meta.env.BASE_URL)} aria-label={t('player.back')}>← <span>{t('player.back')}</span></a>
        <h1 title={t(`games.${game.id}.title`)}>{t(`games.${game.id}.title`)}</h1>
        <div className={styles.actions}>
          <a className={styles.language} lang={i18n.resolvedLanguage === 'tr' ? 'en' : 'tr'} href={getPagePath({ type: 'game', categoryId, gameId }, i18n.resolvedLanguage === 'tr' ? 'en' : 'tr', import.meta.env.BASE_URL)} onClick={() => saveLanguage(i18n.resolvedLanguage === 'tr' ? 'en' : 'tr')} aria-label={t('navigation.language')}>{i18n.resolvedLanguage === 'tr' ? 'EN' : 'TR'}</a>
          <button type="button" onClick={restart} aria-label={t('player.restartLabel')} title={t('player.restartLabel')}>↻ <span>{t('player.restart')}</span></button>
          <button type="button" onClick={toggleFullscreen} aria-label={t('player.fullscreen')} title={t('player.fullscreen')}>⛶ <span>{t('player.fullscreen')}</span></button>
        </div>
      </div>
      {fullscreenError && <p className={styles.error} role="alert">{t(fullscreenError)}</p>}
      {i18n.resolvedLanguage === 'en' && !game.supportsEnglish && <p className={styles.error} role="status">{t('player.untranslated')}</p>}
      <iframe ref={frameRef} className={styles.frame} title={t(`games.${game.id}.title`)} src={`${import.meta.env.BASE_URL}${game.file}?lang=${i18n.resolvedLanguage === 'tr' ? 'tr' : 'en'}`} allowFullScreen onLoad={categoryId === 'keyboard' ? focusGame : undefined} />
    </main>
  );
}
