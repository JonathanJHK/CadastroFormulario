import { Component } from '@angular/core';
import { SharedModule } from '@reflore/app/shared/shared.module';

@Component({
  selector: 'app-notifications-member',
  imports: [SharedModule],
  template: '<router-outlet></router-outlet>',
  standalone: true
})
export class NotificationsMemberComponent {}
