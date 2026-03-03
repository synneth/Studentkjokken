import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

interface LanguageSwitcherProps {
  variant?: 'header' | 'login';
}

export function LanguageSwitcher({ variant = 'header' }: LanguageSwitcherProps) {
  const { user, language, setLanguage } = useAuth();
  const { i18n } = useTranslation();

  const currentLang = user ? language : i18n.language;

  const handleLanguageChange = (lang: string) => {
    if (user) {
      // Innlogget: lagre i Firebase
      setLanguage(lang);
    } else {
      // Ikke innlogget: bare bytt språk midlertidig
      i18n.changeLanguage(lang);
    }
  };

  const isHeader = variant === 'header';

  return (
    <div className="flex gap-2">
      <Button
        variant={currentLang === 'no' ? 'default' : 'ghost'}
        size="sm"
        className={
          currentLang === 'no'
            ? isHeader ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-green-600 hover:bg-green-700'
            : isHeader ? 'text-white hover:bg-emerald-700' : 'hover:bg-green-100'
        }
        onClick={() => handleLanguageChange('no')}
      >
        <img src="/flags/no.webp" alt="Norsk" className="w-6 h-4 mr-2"/> NO
      </Button>
      <Button
        variant={currentLang === 'it' ? 'default' : 'ghost'}
        size="sm"
        className={
          currentLang === 'it'
            ? isHeader ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-green-600 hover:bg-green-700'
            : isHeader ? 'text-white hover:bg-emerald-700' : 'hover:bg-green-100'
        }
        onClick={() => handleLanguageChange('it')}
      >
        <img src="/flags/it.jpg" alt="Italiano" className="w-6 h-4 mr-2"/> IT
      </Button>
    </div>
  );
}
