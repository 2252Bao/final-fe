import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BookingListComponent } from './booking-list.component';
import { BookRoomComponent } from './book-room/book-room.component';
import { EditBookingComponent } from './BookRoomDetail/edit-booking.component';




const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'booklist',
        component: BookingListComponent,
      },
      {
        path: 'bookroom',
        component: BookRoomComponent,
      },
      {
        path: 'editbooking/:id', // 👈 Thêm id ở đây
        component: EditBookingComponent,
      },
    ],
  },
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BookingRoutingModule {}



