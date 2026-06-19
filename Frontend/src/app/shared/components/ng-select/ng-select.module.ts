import { NgModule } from '@angular/core';
import { NgLabelTemplateDirective, NgOptionTemplateDirective, NgSelectComponent } from '@ng-select/ng-select';

@NgModule({
  imports: [NgLabelTemplateDirective, NgOptionTemplateDirective, NgSelectComponent],
  exports: [NgLabelTemplateDirective, NgOptionTemplateDirective, NgSelectComponent]
})
export class NgSelectModule {}
