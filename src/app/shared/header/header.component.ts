import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Language, LanguageService } from '../language/language.service';

/**
 * `HeaderComponent` represents the top navigation bar of the application.
 *
 * It includes language switching, navigation to sections, a full-screen menu, and a clickable logo.
 */
@Component({
    selector: 'app-header',
    imports: [TranslatePipe],
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss',
    host: { '(document:keydown.escape)': 'onEscape()' }
})
export class HeaderComponent {
  /** Whether the menu is open. The app disables the page behind it meanwhile. */
  readonly menuOpen = signal(false);

  private menuButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');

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
    this.menuOpen.set(false);

    // Waits until the menu is closed, because the page cannot take the focus
    // while the menu is open.
    if (document.getElementById(sectionId)) {
      this.afterRender(() => this.showSection(sectionId, 'auto'));
      return;
    }

    await this.router.navigate(['/']);
    this.afterRender(async () => {
      // No smooth scrolling here: Safari stops it when the layout changes, which
      // happens while the fonts load. They also move the section a little, so
      // the position is corrected once they are ready.
      this.showSection(sectionId, 'instant');
      await document.fonts.ready;
      this.showSection(sectionId, 'instant');
    });
  }

  /**
   * Scrolls to a section and moves the keyboard focus there, so that the next
   * press of Tab continues from this point.
   *
   * @param sectionId The ID of the section on the current page.
   * @param behavior `auto` follows the global CSS, which scrolls smoothly unless
   *   the visitor prefers reduced motion. `instant` always jumps.
   */
  private showSection(sectionId: string, behavior: ScrollBehavior) {
    const section = document.getElementById(sectionId);
    if (!section) return;

    section.tabIndex = -1;
    section.focus({ preventScroll: true });
    section.scrollIntoView({ behavior, block: 'start' });
  }

  /** Runs a callback once after Angular has updated the page. */
  private afterRender(callback: () => void) {
    afterNextRender(callback, { injector: this.injector });
  }

  /** Opens or closes the menu. */
  toggleMenu() {
    this.menuOpen.update((open) => !open);
  }

  /** Closes the menu with Escape and returns the focus to the menu button. */
  onEscape() {
    if (!this.menuOpen()) return;

    this.menuOpen.set(false);
    this.menuButton().nativeElement.focus();
  }

  /**
   * Handles a click on the logo. Scrolls up on the homepage and opens the top of
   * the homepage from everywhere else.
   *
   * @param event The triggering click event.
   */
  async goHome(event: MouseEvent) {
    // Leaves "open in new tab" to the browser.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();
    this.menuOpen.set(false);

    if (this.router.url === '/') {
      this.afterRender(() => window.scrollTo({ top: 0 }));
      return;
    }

    await this.router.navigate(['/']);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}
