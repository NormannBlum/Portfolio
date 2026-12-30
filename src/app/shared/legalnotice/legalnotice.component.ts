import { Component, OnInit } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * `LegalnoticeComponent` displays the legal notice (Impressum) of the application.
 *
 * It provides multilingual support and ensures the page is scrolled to the top on load.
 */
@Component({
    selector: 'app-legalnotice',
    imports: [TranslatePipe],
    templateUrl: './legalnotice.component.html',
    styleUrl: './legalnotice.component.scss'
})
export class LegalnoticeComponent implements OnInit {
  /**
   * Lifecycle hook that is called after component initialization.
   * Scrolls the window to the top of the page.
   */
  ngOnInit(): void {
    window.scrollTo(0, 0);
  }
}
