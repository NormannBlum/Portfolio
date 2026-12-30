import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { scrollToSection } from '../../shared/scroll-to-section';

/** A skill with its icon in `assets/icon/skills`. */
interface Skill {
  name: string;
  icon: string;
}

/**
 * `SkillsComponent` displays the "My skills" section.
 *
 * The icons are from Simple Icons 16.42.0 (https://simpleicons.org, CC0). The CSS
 * shield is from version 13.21.0. REST API and Scrum are drawn for this page.
 */
@Component({
    selector: 'app-skills',
    imports: [TranslatePipe],
    templateUrl: './skills.component.html',
    styleUrl: './skills.component.scss'
})
export class SkillsComponent {
  /** Twelve entries fill every row, whether there are 6, 4 or 3 columns. */
  protected readonly skills: readonly Skill[] = [
    { name: 'Angular', icon: 'angular.svg' },
    { name: 'React', icon: 'react.svg' },
    { name: 'JavaScript', icon: 'javascript.svg' },
    { name: 'TypeScript', icon: 'typescript.svg' },
    { name: 'Shopify', icon: 'shopify.svg' },
    { name: 'HTML', icon: 'html.svg' },
    { name: 'CSS', icon: 'css.svg' },
    { name: 'GraphQL', icon: 'graphql.svg' },
    { name: 'REST API', icon: 'rest-api.svg' },
    { name: 'Scrum', icon: 'scrum.svg' },
    { name: 'Git', icon: 'git.svg' },
    { name: 'Figma', icon: 'figma.svg' },
  ];

  protected readonly scrollToSection = scrollToSection;
}
