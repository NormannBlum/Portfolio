import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ScrollRevealDirective } from '../../../shared/scroll-reveal/scroll-reveal.directive';

/**
 * `SingleProjectsComponent` is a presentational component that displays
 * the details of a single project, such as title, description, image, and links.
 *
 * With a mouse, a project opens on hover. On touch devices it opens by itself while
 * it is in the middle of the screen and closes again after that.
 *
 * It supports layout customization through the `reverseLayout` flag.
 */
@Component({
    selector: 'app-single-projects',
    imports: [ScrollRevealDirective, TranslatePipe],
    templateUrl: './single-projects.component.html',
    styleUrl: './single-projects.component.scss'
})
export class SingleProjectsComponent {
  @Input() projectNumber = '';
  @Input() projectTitle = '';
  @Input() projectSkills = '';
  @Input() projectDescription = '';
  @Input() projectImage = '';
  @Input() projectLink = '';
  @Input() projectGithub = '';

  @Input() reverseLayout = false;
}
