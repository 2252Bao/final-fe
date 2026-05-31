import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UnitSelectorCellComponent } from './unit-selector-cell.component';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';  // 🔥 Import ng-select

@NgModule({
  declarations: [UnitSelectorCellComponent],
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule
  ],
  exports: [UnitSelectorCellComponent],
  entryComponents: [UnitSelectorCellComponent]
})
export class UnitSelectorCellModule { }
