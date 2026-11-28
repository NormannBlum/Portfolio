import { Component } from '@angular/core';
import { ScrollRevealDirective } from '../scroll-reveal/scroll-reveal.directive';

/**
 * Decorative arrow pointing down to the right, used as a visual link between two
 * sections of the page.
 *
 * The arrow is an inline SVG that draws itself once it scrolls into view, which
 * is handled by {@link ScrollRevealDirective}.
 */
@Component({
    selector: 'app-arrow-animation-left',
    imports: [ScrollRevealDirective],
    templateUrl: './arrow-animation-left.component.html',
    styleUrl: './arrow-animation-left.component.scss'
})
export class ArrowAnimationLeftComponent {

}
