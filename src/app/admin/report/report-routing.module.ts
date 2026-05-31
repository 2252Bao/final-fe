import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchRevenueReportComponent } from './branch-revenue/branch-revenue-report.component';
import { BookingReportComponent } from './booking-report/booking-report.component';
import { CustomerReportComponent } from './customer-report/customer-report.component';




const routes: Routes = [
  {
      path: '',
      
      children: [
        {
          path: 'branchrevenue',
          component: BranchRevenueReportComponent,
        },
        {
            path: 'booking',
            component: BookingReportComponent,
          },
          {
            path: 'customer',
            component: CustomerReportComponent,
          },
       
      ],
      
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportRoutingModule {}



