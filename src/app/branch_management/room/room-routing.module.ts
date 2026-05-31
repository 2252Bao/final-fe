import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { RoomComponent } from './room.component';
import { RoomListDetailComponent } from './room-list-detail/room-list-detail.component';
import { RoomMListComponent } from './room-management/room-list.component';
import { RoomBookedScheduleComponent } from './room-booked-schedule/room-booked-schedule.component';

const routes: Routes = [
  {
    path: '',
    component: RoomComponent,
    children: [
      {
        path: 'roomlistdetail/:id', // thêm :id ở đây
        component: RoomListDetailComponent,
      },
      {
        path: 'roommangement',
        component: RoomMListComponent,
      },
      {
        path: 'roomschedule/:id', // thêm :id ở đây
        component: RoomBookedScheduleComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RoomRoutingModule {}
