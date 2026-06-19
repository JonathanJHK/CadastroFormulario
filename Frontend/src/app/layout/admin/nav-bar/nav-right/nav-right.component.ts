// angular import
import { Component, inject } from '@angular/core';

// bootstrap import
import { NgbDropdownConfig } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '@reflore/app/core/services/auth.service';
import { ThemeService } from '@reflore/app/core/services/theme.service';
import { SharedModule } from '@reflore/app/shared/shared.module';

// project import

@Component({
  selector: 'app-nav-right',
  imports: [SharedModule],
  templateUrl: './nav-right.component.html',
  styleUrls: ['./nav-right.component.scss'],
  providers: [NgbDropdownConfig]
})
export class NavRightComponent {
  #themeService = inject(ThemeService);
  #authService = inject(AuthService);

  protected userLogged = this.#authService.currentUser();

  // constructor
  constructor() {
    const config = inject(NgbDropdownConfig);

    config.placement = 'bottom-right';
  }

  protected toggleTheme(): void {
    const currentTheme = this.#themeService.getTheme() === 'dark' ? 'light' : 'dark';
    this.#themeService.setTheme(currentTheme);
  }

  protected logout(): void {
    this.#authService.logout();
  }
}
