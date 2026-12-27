import { Service, signal } from '@angular/core';
import { NAME_TRANSLITERATIONS } from './names';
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

  /**
   * Devanagari form of a person name (or the OTHERS / Not Currently Dakhal
   * labels) when Hindi is active, else the name unchanged. A trailing
   * "(1901-1965)"-style lifespan suffix is kept as-is; only the base name is
   * looked up. Names not in the dictionary (e.g. "NA", or a Download
   * Vanshawali form entry) pass through unchanged.
   */
  transliterateName(name: string): string {
    if (this.locale() !== 'hi') {
      return name;
    }
    // Try the whole string first -- some dictionary entries (e.g. "Not
    // Currently Dakhal (Sold / Unassigned)") have their own parentheses that
    // aren't a lifespan suffix, so stripping before this lookup would break them.
    const direct = NAME_TRANSLITERATIONS[name];
    if (direct) {
      return direct;
    }
    const parenIndex = name.indexOf('(');
    if (parenIndex === -1) {
      return name;
    }
    const base = name.slice(0, parenIndex).trim();
    const suffix = name.slice(parenIndex);
    const translated = NAME_TRANSLITERATIONS[base];
    return translated ? `${translated}${suffix}` : name;
  }
}
