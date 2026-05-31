import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { RoomTypeComponent } from './room-type/room-type.component';
import { RoomComponent } from './room.component';
import { RoomTypeInfoComponent } from './room-type-info/room-type-info.component';


import { RoomListDetailComponent } from '../../branch_management/room/room-list-detail/room-list-detail.component';
import { RoomMListComponent } from '../../branch_management/room/room-management/room-list.component';
import { RoomApprovalComponent } from './room-approval/room-approval.component';
import { RoomPricingComponent } from './room-pricing/room-pricing.component';
import { RoomTypeInfo2Component } from './room-type-info/room-type-info2.component';
import { RoomTypeInfo3Component } from './room-type-info/room-type-info3.component';

const routes: Routes = [
  {
      path: '',
      component: RoomComponent,
      children: [
        {
          path: 'roomtype',
          component: RoomTypeComponent,
        },
         {
        path: 'roomtypeinfo/add',
        component: RoomTypeInfoComponent,
      },
      {
        path: 'roomtypeinfo/view/:id',
        component: RoomTypeInfo2Component,
      },
      {
        path: 'roomtypeinfo/edit/:id',
        component: RoomTypeInfo3Component,
      },
          {
            path: 'roomlist',
            component: RoomMListComponent,
          },
          {
            path: 'roomlistdetail',
            component: RoomListDetailComponent,
          },
          {
            path: 'roomapproval',
            component: RoomMListComponent,
          },
          {
            path: 'roompricing',
            component: RoomPricingComponent,
          },
          
      ],
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RoomRoutingModule {}



