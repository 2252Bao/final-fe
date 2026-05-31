import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NationalOccupancyComponent } from './national-occupancy.component';

const routes: Routes = [
  {
    path: '',
    component: NationalOccupancyComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class NationalOccupancyRoutingModule {}
