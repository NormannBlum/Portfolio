import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

const SITE_NAME = 'Normann Blum';

/**
 * `TranslatedTitleStrategy` sets the title of the browser tab in the current
 * language, e.g. "Impressum | Normann Blum".
 *
 * The `title` of a route is a translation key. Routes without one show the site
 * name only.
 */
@Injectable({ providedIn: 'root' })
export class TranslatedTitleStrategy extends TitleStrategy {
  private translate = inject(TranslateService);
  private title = inject(Title);

  private key?: string;

  constructor() {
    super();
    // Also fires when the first language has loaded.
    this.translate.onLangChange.subscribe(() => this.setTitle());
  }

  override updateTitle(snapshot: RouterStateSnapshot) {
    this.key = this.buildTitle(snapshot);
    this.setTitle();
  }

  private setTitle() {
    const pageName = this.key && this.translate.instant(this.key);
    // Without a loaded translation, `instant` returns the key itself.
    const isTranslated = pageName && pageName !== this.key;
    this.title.setTitle(isTranslated ? `${pageName} | ${SITE_NAME}` : SITE_NAME);
  }
}
