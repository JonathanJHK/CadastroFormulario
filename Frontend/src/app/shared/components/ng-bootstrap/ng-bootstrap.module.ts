import { NgModule } from '@angular/core';
import { CardComponent } from '../card/card.component';
import { NgbCollapseModule, NgbModule, NgbPaginationModule, NgbPopoverModule, NgbDatepickerModule } from '@ng-bootstrap/ng-bootstrap';
import { NgScrollbarModule } from 'ngx-scrollbar';

@NgModule({
  imports: [CardComponent, NgbModule, NgScrollbarModule, NgbCollapseModule, NgbPaginationModule, NgbPopoverModule, NgbDatepickerModule],
  exports: [CardComponent, NgbModule, NgScrollbarModule, NgbCollapseModule, NgbPaginationModule, NgbPopoverModule, NgbDatepickerModule]
})
export class NgBoostrapModule {}
