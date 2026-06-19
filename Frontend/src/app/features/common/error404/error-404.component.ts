import { Component } from '@angular/core';
import { SharedModule } from '@reflore/app/shared/shared.module';

@Component({
  imports: [SharedModule],
  selector: 'app-error-404',
  templateUrl: './error-404.component.html',
  styleUrls: ['./error-404.component.scss'],
  standalone: true,
})
export class Error404Component {

}
