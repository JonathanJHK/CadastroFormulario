import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-modal.component.html',
})
export class ConfirmModalComponent {
  @Input() title = 'Confirmação';
  @Input() message = 'Deseja realmente realizar esta ação?';
  @Input() confirmButtonText = 'Sim';
  @Input() cancelButtonText = 'Não';
  @Input() confirmButtonClass = 'btn-danger';

  private modal = inject(NgbActiveModal);

  constructor() {}

  confirm() {
    this.modal.close(true);
  }

  cancel() {
    this.modal.dismiss(false);
  }
}
