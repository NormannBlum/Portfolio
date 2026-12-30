import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Project } from './project.model';
import { SingleProjectsComponent } from './single-projects/single-projects.component';

/**
 * `PortfolioComponent` displays the portfolio section with all projects.
 */
@Component({
    selector: 'app-portfolio',
    imports: [SingleProjectsComponent, TranslatePipe],
    templateUrl: './portfolio.component.html',
    styleUrl: './portfolio.component.scss'
})
export class PortfolioComponent {
  protected readonly projects: readonly Project[] = [
    {
      title: 'El Pollo Loco',
      skills: 'JavaScript | HTML | CSS',
      description: 'portfolio.description.el-pollo-loco',
      image: './assets/img/elpolloloco.png',
      link: 'https://elpolloloco.normann-blum.de/',
      github: 'https://github.com/NormannBlum/ElPolloLoco',
    },
    {
      title: 'Join',
      skills: 'Angular | TypeScript | HTML | CSS | Firebase',
      description: 'portfolio.description.join',
      image: './assets/img/join.jpg',
      link: 'https://join.normann-blum.de/',
      github: 'https://github.com/NormannBlum/Join',
    },
    {
      title: 'Pokédex',
      skills: 'JavaScript | HTML | CSS | Api',
      description: 'portfolio.description.pokedex',
      image: './assets/img/pokedex.png',
      link: 'https://pokedex.normann-blum.de/',
      github: 'https://github.com/NormannBlum/Pokedex',
    },
  ];
}
