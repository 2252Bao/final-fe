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
} from '@nebular/theme';

import { Ng2SmartTableModule } from 'ng2-smart-table';

import { RoomComponent } from './room.component';

import { RoomRoutingModule } from './room-routing.module';
import { SmartTableComponent } from '../../components/tables/smart-table/smart-table.component';
import { TablesRoutingModule } from '../../components/tables/tables-routing.module';

import { ImageViewerDialogModule } from '../common/Image-Viewer-Dialog/image-viewer-dialog.module';
import { ConfirmDialogModule } from '../common/Confirm-Dialog-Component/confirm-dialog.module';

import { RoomListDetailComponent } from './room-list-detail/room-list-detail.component';
import { RoomMListComponent } from './room-management/room-list.component';

import { PriceRangeSliderModule } from '../common/Price-Range-Slider/price-range-slider.module';
import { NgxSliderModule } from '@angular-slider/ngx-slider';
import { ThemeModule } from '../../@theme/theme.module';
import { RoomBookedScheduleComponent } from './room-booked-schedule/room-booked-schedule.component';
import { DayViewComponent } from './room-booked-schedule/day-view/day-view.component';
import { WeekViewComponent } from './room-booked-schedule/week-view/week-view.component';
import { MonthViewComponent } from './room-booked-schedule/month-view/month-view.component';
import { FullCalendarModule } from '@fullcalendar/angular';
import { RoomCardListComponent } from './room-management/room-card-list/room-card-list.component';

@NgModule({
  declarations: [
    RoomComponent,
   
 
    RoomListDetailComponent,
    RoomMListComponent,
    RoomCardListComponent,
    RoomBookedScheduleComponent,
    DayViewComponent,
    WeekViewComponent,
    MonthViewComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    FullCalendarModule,
    // Custom modules
     NbCalendarModule,
      NbCalendarKitModule,
      NbCalendarRangeModule,
     NbDatepickerModule,
    ThemeModule,
    RoomRoutingModule,
    TablesRoutingModule,
    ConfirmDialogModule,
    ImageViewerDialogModule,
    PriceRangeSliderModule,
    NgxSliderModule,

    // Nebular modules
    NbCardModule,
    NbTreeGridModule,
    NbIconModule,
    NbInputModule,
    NbMenuModule,
    NbTabsetModule,
    NbRouteTabsetModule,
    NbStepperModule,
    NbButtonModule,
    NbListModule,
    NbAccordionModule,
    NbUserModule,
    NbToggleModule,
    NbPopoverModule,
    NbSelectModule,

    // Smart Table
    Ng2SmartTableModule,
  ]
})
export class RoomModule2 { }
