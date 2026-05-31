import { RouterModule, Routes, CanActivateFn } from '@angular/router';
import { NgModule, inject } from '@angular/core';

import { PagesComponent } from './pages.component';
import { ECommerceComponent } from '../components/e-commerce/e-commerce.component';
import { AuthAdminGuard } from '../admin/login-admin/auth-admin.guard';
import { AuthAdminService } from '../admin/login-admin/auth-admin.service';
import { Router } from '@angular/router';

// ❌ Chặn riêng lễ tân không được vào các route này
const notForReceptionist: CanActivateFn = () => {
  const auth = inject(AuthAdminService);
  const router = inject(Router);
  const user = auth.getUserData();

  if (user?.position !== 'Lễ tân') return true;

  router.navigate(['/branch/dashboard']); // 🎯 redirect về trang hợp lệ nếu lễ tân
  return false;
};

const routes: Routes = [
  {
    path: '',
    component: PagesComponent,
    canActivate: [AuthAdminGuard],
    children: [
      // ✅ Tất cả người dùng sau đăng nhập đều vào được các route này
      { path: 'dashboard', component: ECommerceComponent },
      { path: 'booking', loadChildren: () => import('./booking/booking-list.module').then(m => m.BookingModule) },
      { path: 'room', loadChildren: () => import('./room/room.module').then(m => m.RoomModule2) },
      { path: 'detail', loadChildren: () => import('./branch-detail/branch-routing.module').then(m => m.BranchRoutingModule) },
      { path: 'invoice', loadChildren: () => import('./invoice/invoice.module').then(m => m.InvoiceModule) },
      { path: 'customer', loadChildren: () => import('./customer/customer.module').then(m => m.CustomerModule) },
      { path: 'account', loadChildren: () => import('./account/account-detail.module').then(m => m.AccountModule) },

      // ❌ Lễ tân bị chặn mấy cái này
      { path: 'report', canActivate: [notForReceptionist], loadChildren: () => import('../admin/report/report.module').then(m => m.ReportModule) },
      { path: 'service', canActivate: [notForReceptionist], loadChildren: () => import('./service/service.module').then(m => m.ServiceModule) },
      { path: 'staff', canActivate: [notForReceptionist], loadChildren: () => import('./staff/staff.module').then(m => m.StaffModule) },
 {
        path: "waiting-list",
        loadChildren: () =>
          import("../admin/waiting-list/waiting-list.module").then(
            (m) => m.WaitingListModule
          ),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PagesRoutingModule {}
