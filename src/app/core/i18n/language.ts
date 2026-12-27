import { Service, signal } from '@angular/core';
import { DEFAULT_LOCALE, Locale, TRANSLATIONS } from './translations';

const STORAGE_KEY = 'bhumi_locale';

function readStoredLocale(): Locale {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'hi' || stored === 'en' ? stored : DEFAULT_LOCALE;
}

@Service()
export class Language {
  readonly locale = signal<Locale>(readStoredLocale());

  constructor() {
    this.applyDocumentLang(this.locale());
  }

  setLocale(locale: Locale): void {
    localStorage.setItem(STORAGE_KEY, locale);
    this.locale.set(locale);
    this.applyDocumentLang(locale);
  }

  /** Looks up `key` in the current locale, falling back to English, then the key itself. */
  translate(key: string, params?: Record<string, string | number | null | undefined>): string {
    const dict = TRANSLATIONS[this.locale()];
    let text = dict[key] ?? TRANSLATIONS[DEFAULT_LOCALE][key] ?? key;
    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.replaceAll(`{{${name}}}`, String(value ?? ''));
      }
    }
    return text;
  }

  private applyDocumentLang(locale: Locale): void {
    document.documentElement.lang = locale;
  }
}
