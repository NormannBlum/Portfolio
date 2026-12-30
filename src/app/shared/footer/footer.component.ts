import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * `FooterComponent` displays the footer section of the application.
 *
 * Its logo scrolls to the top of the page.
 */
@Component({
    selector: 'app-footer',
    imports: [RouterLink, TranslatePipe],
    templateUrl: './footer.component.html',
    styleUrl: './footer.component.scss'
})
export class FooterComponent {
  /** Year shown in the copyright line. */
  readonly currentYear = new Date().getFullYear();

  /**
   * Scrolls the page to the top if already on the homepage,
   * otherwise redirects to the homepage (`'/'`).
   */
  scrollToTop(): void {
    if (
      window.location.pathname === '/' ||
      window.location.pathname === '/index.html'
    ) {
      window.scrollTo({ top: 0 });
    } else {
      window.location.href = '/';
    }
  }
}
