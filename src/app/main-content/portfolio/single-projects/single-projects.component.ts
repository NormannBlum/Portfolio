import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ScrollRevealDirective } from '../../../shared/scroll-reveal/scroll-reveal.directive';
import { Project } from '../project.model';

/**
 * `SingleProjectsComponent` is a presentational component that displays
 * the details of a single project, such as title, description, image, and links.
 *
 * With a mouse, a project opens on hover. On touch devices it opens by itself while
 * it is in the middle of the screen and closes again after that.
 */
@Component({
    selector: 'app-single-projects',
    imports: [ScrollRevealDirective, TranslatePipe],
    templateUrl: './single-projects.component.html',
    styleUrl: './single-projects.component.scss'
})
export class SingleProjectsComponent {
  readonly project = input.required<Project>();
  /** Position of the project in the list, starting at 1. */
  readonly position = input.required<number>();
  /** Number of projects in the list. */
  readonly total = input.required<number>();
  /** Shows the image on the right and the text on the left. */
  readonly reverseLayout = input(false);

  /** For example "01/03". */
  protected readonly number = computed(() =>
    [this.position(), this.total()]
      .map((value) => String(value).padStart(2, '0'))
      .join('/')
  );
}
