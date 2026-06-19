import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '@reflore/app/core/services/auth.service';
import { MemberComponent } from '../member/member.component';
import { AdminComponent } from '../admin/admin.component';
import { eUserRole } from '@reflore/app/shared/enums/user-role.enum';


@Component({
  selector: 'app-dynamic-layout',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dynamic-layout.component.html',
})
export class DynamicLayoutComponent {
  userRole = signal(this.authService.getUserRole()); // Obtém o papel do usuário

  // Define dinamicamente o layout a ser carregado
  layoutComponent = computed(() =>
    this.userRole() === eUserRole.ADMIN ? AdminComponent : MemberComponent
  );

  constructor(private authService: AuthService) {}
}
