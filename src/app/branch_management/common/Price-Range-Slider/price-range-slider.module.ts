import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PriceRangeSliderComponent } from './price-range-slider.component';
import { CommonModule } from '@angular/common';

@NgModule({
    declarations: [

        PriceRangeSliderComponent, 
      ],
  imports: [
    CommonModule, // ✅ Bắt buộc để dùng pipe như `number`, `date`, `currency`,...
    FormsModule
  ],
  exports: [PriceRangeSliderComponent] // ← QUAN TRỌNG
})
export class PriceRangeSliderModule {}
