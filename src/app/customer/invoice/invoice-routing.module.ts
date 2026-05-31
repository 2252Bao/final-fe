import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { InvoiceListComponent } from './InvoiceList/InvoiceListComponent';
import { InvoiceDetailComponent } from './InvoiceDetail/invoice-detail.component';




const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'invoicelist',
        component: InvoiceListComponent,
      },
      {
        path: 'invoicedetail/:id', // 👈 Thêm tham số id ở đây
        component: InvoiceDetailComponent,
      },
    ],
  },
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InvoiceRoutingModule {}



