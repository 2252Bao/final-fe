import { CommonModule } from "@angular/common";
import { DateRangeFilterComponent } from "./date-range-filter.component";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { NbButtonModule, NbDatepickerModule, NbInputModule } from "@nebular/theme";
import { NgModule } from "@angular/core";

@NgModule({
    declarations: [DateRangeFilterComponent],
    imports: [
        CommonModule,
        FormsModule,               // ✅ bắt buộc vì xài ngModel
        NbInputModule,
        NbDatepickerModule,       // ✅ cần cho [nbDatepicker]
        NbButtonModule,
    ],
    exports: [DateRangeFilterComponent],
  })
  export class DateRangeFilterModule {}
  