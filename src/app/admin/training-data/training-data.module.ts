import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Ng2SmartTableModule } from 'ng2-smart-table';

import {
  NbCardModule,
  NbTabsetModule,
  NbButtonModule,
  NbIconModule,
  NbSelectModule,
  NbSpinnerModule,
} from '@nebular/theme';

import { TrainingDataRoutingModule } from './training-data-routing.module';
import { TrainingDataComponent } from './training-data.component';

@NgModule({
  declarations: [TrainingDataComponent],
  imports: [
    CommonModule,
    FormsModule,

    // UI
    NbCardModule,
    NbTabsetModule,
    NbButtonModule,
    NbIconModule,
    NbSelectModule,
    NbSpinnerModule,

    // Table
    Ng2SmartTableModule,

    // Routing
    TrainingDataRoutingModule,
  ],
})
export class TrainingDataModule {}
