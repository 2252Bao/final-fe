import { NgModule } from '@angular/core';
import { CommonModule, WeekDay } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import {
  NbAccordionModule,
  NbButtonModule,
  NbCardModule,
  NbIconModule,
  NbInputModule,
  NbListModule,
  NbMenuModule,
  NbPopoverModule,
  NbRouteTabsetModule,
  NbStepperModule,
  NbTabsetModule,
  NbToggleModule,
  NbTreeGridModule,
  NbUserModule,
  NbSelectModule,
  NbDatepicker,
  NbDatepickerModule,
  NbCalendarModule,
  NbCalendarKitModule,
  NbCalendarRangeModule,
  NbBadgeModule,
} from '@nebular/theme';

import { Ng2SmartTableModule } from 'ng2-smart-table';


import { SmartTableComponent } from '../../components/tables/smart-table/smart-table.component';
import { TablesRoutingModule } from '../../components/tables/tables-routing.module';

import { ImageViewerDialogModule } from '../common/Image-Viewer-Dialog/image-viewer-dialog.module';
import { ConfirmDialogModule } from '../common/Confirm-Dialog-Component/confirm-dialog.module';


import { PriceRangeSliderModule } from '../common/Price-Range-Slider/price-range-slider.module';
import { NgxSliderModule } from '@angular-slider/ngx-slider';
import { ThemeModule } from '../../@theme/theme.module';

import { FullCalendarModule } from '@fullcalendar/angular';


import { InvoiceRoutingModule } from './invoice-routing.module';
import { DateTimeTableModule } from '../common/DateTimeTable/date-time-table.module';
import { InvoiceListComponent } from './InvoiceList/InvoiceListComponent';
import { InvoiceComponent } from './invoice.component';
import { DateRangeFilterModule } from '../common/DateRangeFilter/date-range-filter.module';
import { MoneyFilterModule } from '../common/MoneyFilter/money-filter.module';
import { InvoiceDetailComponent } from './InvoiceDetail/invoice-detail.component';


@NgModule({
  declarations: [
    InvoiceListComponent,
    InvoiceComponent,
    InvoiceDetailComponent
   
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
  
    // Custom app modules
    ThemeModule,
    TablesRoutingModule,
    InvoiceRoutingModule,
    ConfirmDialogModule,
    ImageViewerDialogModule,
    PriceRangeSliderModule,
    DateTimeTableModule,
    DateRangeFilterModule,
    MoneyFilterModule,
  
    // Third-party modules
    FullCalendarModule,
    Ng2SmartTableModule,
    NgxSliderModule,
  
    // Nebular UI modules
    NbCardModule,
    NbIconModule,
    NbTabsetModule,
    NbTreeGridModule,
    NbInputModule,
    NbMenuModule,
    NbStepperModule,
    NbButtonModule,
    NbListModule,
    NbAccordionModule,
    NbUserModule,
    NbToggleModule,
    NbPopoverModule,
    NbSelectModule,
    NbBadgeModule,
  
    // Datepicker & Calendar
    NbCalendarModule,
    NbCalendarKitModule,
    NbCalendarRangeModule,
    NbDatepickerModule.forRoot(),
  ],
  
})
export class InvoiceModule { }
