import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';

const LANGUAGES = ['de', 'en'] as const;
const DEFAULT_LANGUAGE = 'de';
const STORAGE_KEY = 'language';

/** Language keys the website is available in. */
export type Language = (typeof LANGUAGES)[number];

/**
 * `LanguageService` sets the language of the website and remembers the visitor's
 * choice for the next visit.
 *
 * It also keeps `<html lang>` and the meta description in line with the current
 * language, so screen readers and search engines get the right information.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private translate = inject(TranslateService);
  private meta = inject(Meta);
  private document = inject(DOCUMENT);

  /** Starts with the remembered language, or with German on the first visit. */
  init() {
    this.translate.addLangs([...LANGUAGES]);
    this.translate.setDefaultLang(DEFAULT_LANGUAGE);

    this.translate.onLangChange.subscribe(({ lang }) => {
      this.document.documentElement.lang = lang;
      this.meta.updateTag({
        name: 'description',
        content: this.translate.instant('meta.description'),
      });
    });

    this.translate.use(this.readStored() ?? DEFAULT_LANGUAGE);
  }

  /**
   * Switches the language and remembers it. Nothing is stored before the visitor
   * actively chooses a language.
   *
   * @param language The language to switch to.
   */
  select(language: Language) {
    this.translate.use(language);
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Storage can be blocked by browser settings. Switching still works.
    }
  }

  /** Reads the remembered language and ignores unknown values. */
  private readStored(): Language | undefined {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return LANGUAGES.find((language) => language === stored);
    } catch {
      return undefined;
    }
  }
}
