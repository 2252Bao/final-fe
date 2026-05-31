import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddressConfigComponent } from './address-config.component';

const routes: Routes = [
  { path: '', component: AddressConfigComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AddressConfigRoutingModule {}
