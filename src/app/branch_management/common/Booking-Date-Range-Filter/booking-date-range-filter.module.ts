import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NbButtonModule, NbCardModule, NbDatepicker, NbDatepickerModule, NbIconModule, NbInputModule, NbOptionModule, NbSelectModule } from '@nebular/theme';
import { DateTimeFilterComponent } from './booking-date-range-filter.component';
import { FormsModule } from '@angular/forms';
import { Ng2SmartTableModule } from 'ng2-smart-table';



@NgModule({
  declarations: [DateTimeFilterComponent ],
  imports: [
    CommonModule,
    FormsModule, // <-- Thêm dòng này
    NbInputModule,
    NbDatepickerModule,
    NbSelectModule,
    NbOptionModule,
    Ng2SmartTableModule,
    NbIconModule
  ],
  exports: [DateTimeFilterComponent], // 👈 export ra để module khác dùng
})
export class BookingDateRangeFilterModule {}
