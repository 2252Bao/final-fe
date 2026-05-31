import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; // ✅ Thêm dòng này

import { NbAccordionModule, NbButtonModule, NbCardModule, NbIconModule, NbInputModule, NbListModule, NbMenuModule, NbPopoverModule, NbRouteTabsetModule, NbStepperModule, NbTabsetModule, NbTreeGridModule, NbUserModule } from '@nebular/theme';

import { ReactiveFormsModule } from '@angular/forms';
import { ThemeModule } from '../../@theme/theme.module';
import { LayoutRoutingModule } from '../../components/layout/layout-routing.module';

import { FormsModule as ngFormsModule } from '@angular/forms';
import { SmartTableComponent } from '../../components/tables/smart-table/smart-table.component';
import { TablesRoutingModule } from '../../components/tables/tables-routing.module';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import {   NbSelectModule } from '@nebular/theme';
import { ImageViewerDialogModule } from '../common/Image-Viewer-Dialog/image-viewer-dialog.module';
import { ConfirmDialogModule } from '../common/Confirm-Dialog-Component/confirm-dialog.module';

import { ImageUploaderCellComponent } from '../common/Image-Uploader-Cell/image-uploader-cell.component';
import { ImageUploaderCellModule } from '../common/Image-Uploader-Cell/image-uploader-cell.module';
import { CatagoryComponent } from './catagory.component';
import { AmenitiesListComponent } from './amenities/amenities-list.component';
import { CatagoryRoutingModule } from './catagory-routing.module';
import { AssetListComponent } from './asset/asset-list.component';
import { HotelAreaListComponent } from './hotel-area/hotel-area-list.component';
import { ServiceUnitComponent } from './service-unit/service-unit.component';
import { GoodsUnitComponent } from './goods-unit/goods-unit.component';
import { BranchFacilityComponent } from './branch-facility/branch-facility.component';


@NgModule({
  declarations: [
   CatagoryComponent
   ,AmenitiesListComponent
   ,AssetListComponent
,  HotelAreaListComponent
,ServiceUnitComponent
,GoodsUnitComponent
,BranchFacilityComponent],
  imports: [
    ImageUploaderCellModule,
    NbPopoverModule,
    ConfirmDialogModule ,
    ImageViewerDialogModule,
        NbCardModule,
        NbTreeGridModule,
        NbIconModule,
        NbInputModule,
        ThemeModule,
        TablesRoutingModule,
        Ng2SmartTableModule,
        NbSelectModule,
    CommonModule,
    RouterModule, 
    
    NbCardModule,
   ThemeModule,
      NbMenuModule,
        ReactiveFormsModule,
        ThemeModule,
        NbTabsetModule,
        NbRouteTabsetModule,
        NbStepperModule,
        NbCardModule,
        NbButtonModule,
        NbListModule,
        NbAccordionModule,
        NbUserModule,
        LayoutRoutingModule,
        ngFormsModule,
        CommonModule,
    RouterModule, 
   CatagoryRoutingModule,
    NbCardModule,
  
        ReactiveFormsModule,
        ThemeModule,
        NbTabsetModule,
        NbRouteTabsetModule,
        NbStepperModule,
        NbCardModule,
        NbButtonModule,
        NbListModule,
        NbAccordionModule,
        NbUserModule,
        LayoutRoutingModule,
  ],
  
})
export class CatagoryModule { }
