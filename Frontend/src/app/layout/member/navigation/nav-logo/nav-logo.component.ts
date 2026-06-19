// angular import
import { Component, Input, output } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@reflore/app/shared/shared.module';
import { environment } from '@reflore/environments/environment';

// project import

@Component({
  selector: 'app-nav-logo-member',
  imports: [SharedModule, RouterModule],
  templateUrl: './nav-logo.component.html',
  styleUrls: ['./nav-logo.component.scss'],
  standalone: true,
})
export class NavLogoComponent {
  // public props
  @Input() navCollapsed: boolean;
  NavCollapse = output();
  windowWidth = window.innerWidth;
  protected environment = environment;

  // public method
  navCollapse() {
    if (this.windowWidth >= 992) {
      this.navCollapsed = !this.navCollapsed;
      this.NavCollapse.emit();
    }
  }
}
