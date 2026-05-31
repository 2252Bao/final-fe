import { RouterModule, Routes, CanActivateFn } from '@angular/router';
import { NgModule, inject } from '@angular/core';

import { PagesComponent } from './pages.component';
import { ECommerceComponent } from '../components/e-commerce/e-commerce.component';

import { Router } from '@angular/router';
import { AuthAdminService } from './login-admin/auth-admin.service';

// ✅ Guard chặn khách chưa login
const customerOnly: CanActivateFn = () => {
  const auth = inject(AuthAdminService); // dùng cho customer
  const router = inject(Router);
  const token = auth.getToken();

  if (token) return true;

  router.navigate(['/auth/login-customer']); // tuỳ route login
  return false;
};

const routes: Routes = [
  {
    path: '',
    component: PagesComponent,
    canActivate: [customerOnly],
    children: [
  { path: 'dashboard', component: ECommerceComponent },
  { path: 'booking', loadChildren: () => import('./booking/booking-list.module').then(m => m.BookingModule) },
  { path: 'invoice', loadChildren: () => import('./invoice/invoice.module').then(m => m.InvoiceModule) },
  { path: 'account', loadChildren: () => import('./account/account-detail.module').then(m => m.AccountModule) },
  { path: 'face', loadChildren: () => import('./face/face.module').then(m => m.FaceModule) },
  { path: 'chat', loadChildren: () => import('./chatbox/chat-ui.module').then(m => m.ChatUiModule) },

  // 🆕 Thêm dòng này vào
  { path: 'branch-detail', loadChildren: () => import('./branch-detail/branch.module').then(m => m.BranchModule) },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
]

  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PagesRoutingModule {}
