(function () {
  const requested = new URLSearchParams(window.location.search).get('lang');
  const language = requested === 'en' ? 'en' : 'tr';
  document.documentElement.lang = language;

  window.GameI18n = {
    language,
    create(dictionaries) {
      return dictionaries[language];
    },
  };
})();
