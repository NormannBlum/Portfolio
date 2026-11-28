import { Component } from '@angular/core';
import { ScrollRevealDirective } from '../scroll-reveal/scroll-reveal.directive';

/**
 * Decorative arrow pointing down to the left, used as a visual link between two
 * sections of the page.
 *
 * The arrow is an inline SVG that draws itself once it scrolls into view, which
 * is handled by {@link ScrollRevealDirective}.
 */
@Component({
    selector: 'app-arrow-animation-right',
    imports: [ScrollRevealDirective],
    templateUrl: './arrow-animation-right.component.html',
    styleUrl: './arrow-animation-right.component.scss'
})
export class ArrowAnimationRightComponent {

}
