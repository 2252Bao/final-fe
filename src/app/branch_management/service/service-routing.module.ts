import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ServiceComponent } from './service.component';
import { ServiceListComponent } from './service/service-list.component';
import { GoodsListComponent } from './goods/goods-list.component';



const routes: Routes = [
  {
      path: '',
      component: ServiceComponent,
      children: [
        {
          path: 'servicelist',
          component: ServiceListComponent,
        },
        {
            path: 'goods',
            component: GoodsListComponent,
          },
      ],
      
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ServiceRoutingModule {}



