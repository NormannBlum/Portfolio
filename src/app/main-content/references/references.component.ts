import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** What a colleague says. `text` is a translation key. */
interface Reference {
  name: string;
  position: string;
  text: string;
}

/**
 * `ReferencesComponent` displays a list of references or testimonials.
 */
@Component({
    selector: 'app-references',
    imports: [TranslatePipe],
    templateUrl: './references.component.html',
    styleUrl: './references.component.scss'
})
export class ReferencesComponent {
  protected readonly referenceList: readonly Reference[] = [
    {
      name: 'Marco Gollmer',
      position: 'Team Partner',
      text: 'references.text1',
    },
    {
      name: 'Philipp Franke',
      position: 'Team Partner',
      text: 'references.text2',
    },
    {
      name: 'Martin Bock',
      position: 'Team Partner',
      text: 'references.text3',
    },
  ];
}
