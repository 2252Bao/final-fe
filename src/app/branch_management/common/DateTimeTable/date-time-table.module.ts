import { NgModule } from '@angular/core';
import { NbCardModule, NbDatepickerModule, NbIconModule, NbInputModule } from '@nebular/theme';
import { SmartTableDatepickerRenderComponent } from './smart-table-datepicker-render.component';
import { SmartTableDatepickerComponent } from './smart-table-datepicker.component';
import { FormsModule } from '@angular/forms';
import { OwlDateTimeModule, OwlNativeDateTimeModule } from 'ng-pick-datetime';


@NgModule({
  declarations: [SmartTableDatepickerRenderComponent,SmartTableDatepickerComponent],
  imports: [
    NbCardModule,
    NbIconModule, 
    FormsModule,
    OwlDateTimeModule,
    OwlNativeDateTimeModule,
    FormsModule,
    NbDatepickerModule.forRoot(),
    NbInputModule,
    // các module khác như NbButtonModule, NbInputModule nếu có dùng
  ],
})
export class DateTimeTableModule {}
