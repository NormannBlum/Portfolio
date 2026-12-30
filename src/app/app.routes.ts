import { Routes } from '@angular/router';
import { MainContentComponent } from './main-content/main-content.component';
import { PolicyComponent } from './shared/policy/policy.component';
import { LegalnoticeComponent } from './shared/legalnotice/legalnotice.component';

/** Routes of the website. A `title` is a translation key. */
export const routes: Routes = [
    { path: '', component: MainContentComponent},
    { path: 'legalnotice', title: 'legalnotice.title', component: LegalnoticeComponent},
    { path: 'policy', title: 'policy.title', component: PolicyComponent},
];
  