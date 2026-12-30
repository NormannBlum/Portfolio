import { Component, OnInit } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * `PolicyComponent` displays the privacy policy or legal notice page.
 *
 * It includes translation support and ensures the page scrolls to the top on load.
 */
@Component({
    selector: 'app-policy',
    imports: [TranslatePipe],
    templateUrl: './policy.component.html',
    styleUrl: './policy.component.scss'
})
export class PolicyComponent implements OnInit {
  /**
   * Lifecycle hook that runs after component initialization.
   * Scrolls the page to the top.
   */
  ngOnInit(): void {
    window.scrollTo(0, 0);
  }
}
