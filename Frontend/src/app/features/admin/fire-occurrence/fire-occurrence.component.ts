import { Component } from '@angular/core';
import { SharedModule } from '@reflore/app/shared/shared.module';

@Component({
  selector: 'app-fire-occurrence-admin',
  imports: [SharedModule],
  template: '<router-outlet></router-outlet>',
  standalone: true
})
export class FireOccurrenceComponent {}
