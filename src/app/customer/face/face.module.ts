import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import {
  NbCardModule,
  NbButtonModule,
  NbIconModule,
  NbInputModule,
  NbRadioModule,
  NbSpinnerModule,
} from '@nebular/theme';

import { FaceComponent } from './face.component';
import { FaceRoutingModule } from './face-routing.module';


@NgModule({
  declarations: [FaceComponent],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    FaceRoutingModule,

    // Nebular UI Modules
    NbCardModule,
    NbButtonModule,
    NbIconModule,
    NbInputModule,
    NbRadioModule, 
    NbSpinnerModule,
  ],
})
export class FaceModule {}
