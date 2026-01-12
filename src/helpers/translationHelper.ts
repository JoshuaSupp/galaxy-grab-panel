const { translate, setLanguage } = require('exagaming-translations-package');

//translation helper
export function initializeTranslation(): void {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        let lang = urlParams.get('lang') || urlParams.get('Lang') || 'USD';
      if (lang === 'tr') {
        setLanguage('tr');
        //console.log('[ModeSelector] Language set to Turkish for TRY currency');
      } else {
        setLanguage('en');
        //console.log('[ModeSelector] Language set to English for currency:', currency);
      }
    } catch (error) {
      console.error('[ModeSelector] Error initializing translation:', error);
      setLanguage('en');
    }
}

// Get translated text using the translation package
export function getTranslatedText(key: string): string {
    try {
      return translate(key) || key;
    } catch (error) {
      console.error('[ModeSelector] Translation error for key:', key, error);
      return key;
    }
}