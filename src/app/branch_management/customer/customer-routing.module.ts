import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomerComponent } from './customer.component';
import { CustomerListComponent } from './CustomerList/customer-list.component';
import { CustomerDetailComponent } from './CustomerDetail/customer-detail.component';



const routes: Routes = [
  {
      path: '',
      children: [
        {
          path: 'customerlist',
          component: CustomerListComponent,
        },
        {
            path: 'customer-detail',
            component: CustomerDetailComponent,
          },
        
      ],
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CustomerRoutingModule {}



