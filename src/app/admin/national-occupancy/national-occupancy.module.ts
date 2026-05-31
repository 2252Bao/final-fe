import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  NbCardModule,
  NbSelectModule,
  NbInputModule,
  NbButtonModule,
  NbIconModule,
  NbSpinnerModule,
  NbProgressBarModule,
} from '@nebular/theme';

import { NationalOccupancyComponent } from './national-occupancy.component';
import { NationalOccupancyRoutingModule } from './national-occupancy-routing.module';

@NgModule({
  declarations: [NationalOccupancyComponent],
  imports: [
    CommonModule,
    FormsModule,

    // routing
    NationalOccupancyRoutingModule,

    // nebular
    NbCardModule,
    NbSelectModule,
    NbInputModule,
    NbButtonModule,
    NbIconModule,
    NbSpinnerModule,
    NbProgressBarModule,
  ],
})
export class NationalOccupancyModule {}
