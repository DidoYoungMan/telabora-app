export interface Language {
  code: string;
  name: string;
  native: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  { code: 'fr', name: 'Français', native: 'Français', flag: '🇫🇷' },
  { code: 'en', name: 'Anglais', native: 'English', flag: '🇬🇧' },
  { code: 'rn', name: 'Kirundi', native: 'Ikirundi', flag: '🇧🇮' },
  { code: 'rw', name: 'Kinyarwanda', native: 'Ikinyarwanda', flag: '🇷🇼' },
  { code: 'sw', name: 'Swahili', native: 'Kiswahili', flag: '🇹🇿' },
  { code: 'es', name: 'Espagnol', native: 'Español', flag: '🇪🇸' },
  { code: 'ar', name: 'Arabe', native: 'العربية', flag: '🇸🇦' },
  { code: 'pt', name: 'Portugais', native: 'Português', flag: '🇵🇹' },
];