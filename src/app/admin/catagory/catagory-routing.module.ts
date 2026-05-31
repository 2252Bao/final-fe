import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AmenitiesListComponent } from './amenities/amenities-list.component';
import { AssetListComponent } from './asset/asset-list.component';
import { HotelAreaListComponent } from './hotel-area/hotel-area-list.component';
import { ServiceUnitComponent } from './service-unit/service-unit.component';
import { GoodsUnitComponent } from './goods-unit/goods-unit.component';
import { BranchFacilityComponent } from './branch-facility/branch-facility.component';



const routes: Routes = [
  {
      path: '',
      children: [
        {
          path: 'amentities',
          component: AmenitiesListComponent,
        },
         {
          path: 'branchamentities',
          component: BranchFacilityComponent,
        },
        {
            path: 'asset',
            component: AssetListComponent,
          },
          {
            path: 'hotelarea',
            component: HotelAreaListComponent,
          },
          {
            path: 'serviceunit',
            component: ServiceUnitComponent,
          },
          {
            path: 'goodsunit',
            component: GoodsUnitComponent,
          },
      ],
      
    },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CatagoryRoutingModule {}



