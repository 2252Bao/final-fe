import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  NbCardModule,
  NbInputModule,
  NbButtonModule,
  NbToastrModule,
  NbSelectModule,
  NbIconModule,
} from '@nebular/theme';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { HotelPolicyComponent } from './hotel-policy.component';
import { HotelPolicyRoutingModule } from './hotel-policy-routing.module';

@NgModule({
  declarations: [HotelPolicyComponent],
  imports: [
    CommonModule,
    FormsModule,
    HotelPolicyRoutingModule,

    // Nebular UI modules
    NbCardModule,
    NbInputModule,
    NbButtonModule,
    NbSelectModule,
    NbIconModule,
    NbToastrModule.forRoot(),

    // Smart Table
    Ng2SmartTableModule,
  ],
})
export class HotelPolicyModule {}
