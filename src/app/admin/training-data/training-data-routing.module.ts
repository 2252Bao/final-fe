import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TrainingDataComponent } from './training-data.component';

const routes: Routes = [
  {
    path: '',
    component: TrainingDataComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TrainingDataRoutingModule {}
