// angular import
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { BreadcrumbsComponent } from '@reflore/app/shared/components/breadcrumbs/breadcrumbs.component';

@Component({
  selector: 'app-guest',
  imports: [RouterModule, BreadcrumbsComponent],
  templateUrl: './guest.component.html',
  styleUrls: ['./guest.component.scss']
})
export class GuestComponent {}
