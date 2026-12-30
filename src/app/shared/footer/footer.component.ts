import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * `FooterComponent` displays the footer section of the application.
 */
@Component({
    selector: 'app-footer',
    imports: [RouterLink, TranslatePipe],
    templateUrl: './footer.component.html',
    styleUrl: './footer.component.scss'
})
export class FooterComponent {
  private router = inject(Router);

  /** Year shown in the copyright line. */
  readonly currentYear = new Date().getFullYear();

  /**
   * Scrolls to the top. On other pages it jumps, because the logo opens the
   * homepage there and Safari stops smooth scrolling when the content changes.
   */
  protected scrollToTop() {
    const behavior = this.router.url === '/' ? 'auto' : 'instant';
    window.scrollTo({ top: 0, behavior });
  }
}
