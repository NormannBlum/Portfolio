import { CommonModule } from '@angular/common';
import { afterNextRender, Component, inject, Injector } from '@angular/core';
import { Router } from '@angular/router';
import {
  TranslatePipe,
  TranslateDirective,
  TranslateService,
} from '@ngx-translate/core';
import { Language, LanguageService } from '../language/language.service';

/**
 * `HeaderComponent` represents the top navigation bar of the application.
 *
 * It includes language switching, navigation to sections, responsive menu toggling, and a clickable logo.
 */
@Component({
    selector: 'app-header',
    imports: [CommonModule, TranslatePipe],
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss'
})
export class HeaderComponent {
  /**
   * Controls whether the mobile navigation menu is toggled open or closed.
   */
  isToggle = true;

  private languageService = inject(LanguageService);
  private injector = inject(Injector);

  /**
   * Creates an instance of `HeaderComponent`.
   *
   * @param translate The translation service used to change languages.
   * @param router The Angular router used for navigation.
   */
  constructor(public translate: TranslateService, private router: Router) {}

  /**
   * Changes the application's current language.
   *
   * @param language The language key to switch to (e.g. 'en', 'de').
   */
  changeLanguage(language: Language) {
    this.languageService.select(language);
  }

  /**
   * Goes to a section by its element ID and closes the menu.
   *
   * On the homepage the page scrolls there smoothly. The sections do not exist on
   * other pages, so from there the homepage opens directly at the section.
   *
   * @param event The triggering click event.
   * @param sectionId The ID of the section to scroll to.
   */
  async scrollToSection(event: Event, sectionId: string) {
    event.preventDefault();
    this.isToggle = true;

    if (document.getElementById(sectionId)) {
      this.scrollIntoView(sectionId, 'smooth');
      return;
    }

    await this.router.navigate(['/']);
    afterNextRender(
      async () => {
        // No smooth scrolling here: Safari stops it when the layout changes, which
        // happens while the fonts load. They also move the section a little, so
        // the position is corrected once they are ready.
        this.scrollIntoView(sectionId, 'instant');
        await document.fonts.ready;
        this.scrollIntoView(sectionId, 'instant');
      },
      { injector: this.injector }
    );
  }

  /**
   * Scrolls to an element on the current page.
   *
   * @param elementId The ID of the element to scroll to.
   * @param behavior Whether to scroll smoothly or to jump.
   */
  private scrollIntoView(elementId: string, behavior: ScrollBehavior) {
    document
      .getElementById(elementId)
      ?.scrollIntoView({ behavior, block: 'start' });
  }

  /**
   * Toggles the visibility of the mobile navigation menu.
   */
  toggleMenu() {
    this.isToggle = !this.isToggle;
  }

  /**
   * Handles the behavior when the logo is clicked.
   * Scrolls to the top if already on the homepage; otherwise, navigates to the homepage.
   */
  onLogoClick(): void {
    if (this.router.url === '/' || this.router.url === '/index.html') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      this.router.navigate(['/']);
    }
  }
}
