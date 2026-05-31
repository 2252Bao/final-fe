import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NbButtonModule, NbInputModule, NbDialogModule } from '@nebular/theme';
import { MoneyFilterComponent } from './money-filter.component';
import { PriceRangeSliderModule } from '../Price-Range-Slider/price-range-slider.module';
import { PriceRangeDialogComponent } from './price-range-dialog.component';


@NgModule({
  declarations: [MoneyFilterComponent,PriceRangeDialogComponent],
  imports: [
    CommonModule,
    FormsModule,
    NbButtonModule,
    NbInputModule,
    NbDialogModule.forChild(),
    PriceRangeSliderModule
  ],
  exports: [MoneyFilterComponent],
})
export class MoneyFilterModule {}