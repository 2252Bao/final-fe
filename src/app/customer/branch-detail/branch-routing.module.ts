import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchComponent } from './branch.component';
import { BranchDetailComponent } from './branch-detail.component';


const routes: Routes = [
  {
    path: '',
    component: BranchComponent,
    children: [
      {
        path: ':id', // 🆕 thêm route động
        component: BranchDetailComponent,
      },
    ],
  },
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BranchRoutingModule {}
