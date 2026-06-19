import { Component } from '@angular/core';
import { SharedModule } from '@reflore/app/shared/shared.module';

@Component({
  selector: 'app-basic-typography',
  standalone: true,
  imports: [SharedModule],
  templateUrl: './basic-typography.component.html',
  styleUrls: ['./basic-typography.component.scss']
})
export default class BasicTypographyComponent {}
