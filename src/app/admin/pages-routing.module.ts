import { RouterModule, Routes, CanActivateFn } from "@angular/router";
import { NgModule, inject } from "@angular/core";

import { PagesComponent } from "./pages.component";
import { ECommerceComponent } from "../components/e-commerce/e-commerce.component";
import { AuthAdminGuard } from "../admin/login-admin/auth-admin.guard";
import { AuthAdminService } from "../admin/login-admin/auth-admin.service";
import { Router } from "@angular/router";

// 🔐 Chỉ cho "Quản lý hệ thống"
const onlySystemAdmin: CanActivateFn = () => {
  const auth = inject(AuthAdminService);
  const router = inject(Router);
  const user = auth.getUserData();

  if (user?.position === "Quản trị hệ thống") {
    return true;
  }

  router.navigate(["/auth/login"]);
  return false;
};

const routes: Routes = [
  {
    path: "",
    component: PagesComponent,
    canActivate: [AuthAdminGuard], // ✅ chỉ cần đăng nhập
    children: [
      // ✅ Ai đăng nhập cũng vào được
      {
        path: "room",
        loadChildren: () =>
          import("./room/room.module").then((m) => m.RoomModule),
      },
      {
        path: "waiting-list",
        loadChildren: () =>
          import("./waiting-list/waiting-list.module").then(
            (m) => m.WaitingListModule
          ),
      },
{
  path: "training-data",
  canActivate: [onlySystemAdmin], // hoặc bỏ nếu ai login cũng xem được
  loadChildren: () =>
    import("./training-data/training-data.module").then((m) => m.TrainingDataModule),
},
{
  path: "address-config",
  canActivate: [onlySystemAdmin], // hoặc bỏ nếu ai login cũng vào được
  loadChildren: () =>
    import("./address-config/address-config.module").then(m => m.AddressConfigModule),
},

      // ❌ Các route này chỉ dành cho Quản lý hệ thống
      {
        path: "dashboard",
        canActivate: [onlySystemAdmin],
        component: ECommerceComponent,
      },
      {
        path: "service",
        canActivate: [onlySystemAdmin],
        loadChildren: () =>
          import("./service/service.module").then((m) => m.ServiceModule),
      },
      {
        path: "report",
        canActivate: [onlySystemAdmin],
        loadChildren: () =>
          import("./report/report.module").then((m) => m.ReportModule),
      },
      {
        path: "catagory",
        canActivate: [onlySystemAdmin],
        loadChildren: () =>
          import("./catagory/catagory.module").then((m) => m.CatagoryModule),
      },
      {
        path: "customer",
        canActivate: [onlySystemAdmin],
        loadChildren: () =>
          import("../branch_management/customer/customer.module").then(
            (m) => m.CustomerModule
          ),
      },
      {
        path: "national-occupancy",
        canActivate: [onlySystemAdmin], // hoặc bỏ nếu ai login cũng xem được
        loadChildren: () => import("./national-occupancy/national-occupancy.module").then((m) => m.NationalOccupancyModule),
      },

      {
        path: "staff",
        canActivate: [onlySystemAdmin],
        loadChildren: () =>
          import("./staff/staff.module").then((m) => m.StaffModule),
      },
      {
        path: "account",
        canActivate: [onlySystemAdmin],
        loadChildren: () =>
          import("../branch_management/account/account-detail.module").then(
            (m) => m.AccountModule
          ),
      },
      {
        path: "hotelpolicy",
        canActivate: [onlySystemAdmin],
        loadChildren: () =>
          import("./hotel-policy/hotel-policy.module").then(
            (m) => m.HotelPolicyModule
          ),
      },
      {
        path: "hotel",
        canActivate: [onlySystemAdmin],
        loadChildren: () =>
          import("./hotel-list/hotel.module").then((m) => m.HotelModule),
      },

      // Mặc định
      { path: "", redirectTo: "room", pathMatch: "full" },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PagesRoutingModule {}
