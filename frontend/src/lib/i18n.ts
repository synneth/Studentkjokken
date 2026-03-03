import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import no from '../locales/no.json';
import it from '../locales/it.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      no: { translation: no },
      it: { translation: it }
    },
    lng: 'no', // Default språk
    fallbackLng: 'no',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
