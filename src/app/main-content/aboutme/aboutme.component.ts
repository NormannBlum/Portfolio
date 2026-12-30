import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { scrollToSection } from '../../shared/scroll-to-section';

/**
 * `AboutmeComponent` displays the "About me" section.
 */
@Component({
    selector: 'app-aboutme',
    imports: [TranslatePipe],
    templateUrl: './aboutme.component.html',
    styleUrl: './aboutme.component.scss'
})
export class AboutmeComponent {
  protected readonly scrollToSection = scrollToSection;
}
