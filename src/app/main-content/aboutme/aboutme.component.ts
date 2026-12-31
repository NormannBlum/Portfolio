import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ScrollRevealDirective } from '../../shared/scroll-reveal/scroll-reveal.directive';
import { scrollToSection } from '../../shared/scroll-to-section';

/**
 * `AboutmeComponent` displays the "About me" section.
 */
@Component({
    selector: 'app-aboutme',
    imports: [ScrollRevealDirective, TranslatePipe],
    templateUrl: './aboutme.component.html',
    styleUrl: './aboutme.component.scss'
})
export class AboutmeComponent {
  protected readonly scrollToSection = scrollToSection;
}
