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
  NbRadioModule,
  NbDialogModule,
  NbChatModule,
} from '@nebular/theme';

import { Ng2SmartTableModule } from 'ng2-smart-table';


import { SmartTableComponent } from '../../components/tables/smart-table/smart-table.component';
import { TablesRoutingModule } from '../../components/tables/tables-routing.module';




import { NgxSliderModule } from '@angular-slider/ngx-slider';
import { ThemeModule } from '../../@theme/theme.module';

import { FullCalendarModule } from '@fullcalendar/angular';
import { BookingListComponent } from './booking-list.component';
import { BookingRoutingModule } from './booking-list-routing.module';

import { BookRoomComponent } from './book-room/book-room.component';
import { GuestInfoDialogComponent } from './book-room/Guest-Info-Dialog/guest-info-dialog.component';
import { RoomGuestSelectorComponent } from './book-room/Room-Guest-Selector/room-guest-selector.component';
import { NbDateFnsDateModule } from '@nebular/date-fns';

import { GuestFormComponent } from './BookRoomDetail/GuestInfomation/guest-form.component';
import { EditBookingComponent } from './BookRoomDetail/edit-booking.component';
import { RoomUsageInfoComponent } from './BookRoomDetail/RoomUsage/room-usage-info.component';
import { CustomerCareComponent } from './BookRoomDetail/CustomerCare/customer-care.component';
import { ChatService } from '../../components/extra-components/chat/chat.service';
import { CheckTimeDialogComponent } from './BookRoomDetail/CheckTimeDialog/check-time-dialog.component';
import { BookingDateRangeFilterModule } from '../../branch_management/common/Booking-Date-Range-Filter/booking-date-range-filter.module';
import { ConfirmDialogModule } from '../../branch_management/common/Confirm-Dialog-Component/confirm-dialog.module';
import { ImageViewerDialogModule } from '../../branch_management/common/Image-Viewer-Dialog/image-viewer-dialog.module';
import { PriceRangeSliderModule } from '../../branch_management/common/Price-Range-Slider/price-range-slider.module';

@NgModule({
  declarations: [
    CustomerCareComponent,
    RoomUsageInfoComponent,
   BookingListComponent,
   BookRoomComponent,
   GuestInfoDialogComponent,
   RoomGuestSelectorComponent,
   EditBookingComponent,
   GuestFormComponent,
   CheckTimeDialogComponent
  ],
  imports: [
    NbDatepickerModule.forRoot(),
    NbInputModule,
    ReactiveFormsModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NbDatepickerModule,
    ThemeModule,
    Ng2SmartTableModule,
    FullCalendarModule,
    FormsModule,
    NbInputModule,
    NbDatepickerModule.forRoot(),   // quan trọng!
     NbDateFnsDateModule, 
    NbDatepickerModule,
    BookingDateRangeFilterModule,
    NbSelectModule,
    NbInputModule,
    NbRadioModule,
    NbDatepickerModule.forRoot(), // <-- chú ý `.forRoot()`
    NbButtonModule,
    NbDialogModule.forChild(), // hoặc forRoot() nếu ở AppModule
    NbCardModule,
    FormsModule,
    BookingDateRangeFilterModule,
    BookingRoutingModule,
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
    NbChatModule,
    // Smart Table
    Ng2SmartTableModule,
    NbButtonModule,
  ],
  providers: [
    ChatService,
  ]
})
export class BookingModule { }
