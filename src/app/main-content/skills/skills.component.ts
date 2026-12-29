import { Component } from '@angular/core';
import {
  TranslatePipe,
  TranslateDirective,
  TranslateService,
} from '@ngx-translate/core';

/** A skill with its icon in `assets/icon/skills`. */
interface Skill {
  name: string;
  icon: string;
}

/**
 * `SkillsComponent` displays the user's skills section.
 *
 * It includes support for language switching and smooth scrolling to other sections.
 *
 * The icons are from Simple Icons 16.42.0 (https://simpleicons.org, CC0). The CSS
 * shield is from version 13.21.0. REST API and Scrum are drawn for this page.
 */
@Component({
    selector: 'app-skills',
    imports: [TranslatePipe],
    templateUrl: './skills.component.html',
    styleUrls: ['./skills.component.scss']
})
export class SkillsComponent {
  /** Twelve entries fill every row, whether there are 6, 4 or 3 columns. */
  readonly skills: readonly Skill[] = [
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

  /**
   * Initializes the `SkillsComponent` with translation service.
   *
   * @param translate The translation service used to manage the active language.
   */
  constructor(public translate: TranslateService) {}

  /**
   * Switches the active language of the application.
   *
   * @param language The language key to switch to (e.g., 'en', 'de').
   */
  changeLanguage(language: string) {
    this.translate.use(language);
  }

  /**
   * Smoothly scrolls the page to the given section by its ID.
   *
   * @param event The event triggered by the link click.
   * @param sectionId The ID of the target section to scroll to.
   */
  scrollToSection(event: Event, sectionId: string) {
    event.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ block: 'start' });
    }
  }
}
