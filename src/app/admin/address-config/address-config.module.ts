import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  NbCardModule,
  NbButtonModule,
  NbIconModule,
  NbInputModule,
  NbSpinnerModule,
  NbToastrModule,
} from '@nebular/theme';

import { AddressConfigRoutingModule } from './address-config-routing.module';
import { AddressConfigComponent } from './address-config.component';

@NgModule({
  declarations: [AddressConfigComponent],
  imports: [
    CommonModule,
    FormsModule,

    NbCardModule,
    NbButtonModule,
    NbIconModule,
    NbInputModule,
    NbSpinnerModule,
    NbToastrModule,

    AddressConfigRoutingModule,
  ],
})
export class AddressConfigModule {}
