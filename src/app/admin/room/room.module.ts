import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router'; // ✅ Thêm dòng này

import { NbAccordionModule, NbButtonModule, NbCardModule, NbIconModule, NbInputModule, NbListModule, NbMenuModule, NbPopoverModule, NbRouteTabsetModule, NbStepperModule, NbTabsetModule, NbTreeGridModule, NbUserModule } from '@nebular/theme';

import { ReactiveFormsModule } from '@angular/forms';
import { ThemeModule } from '../../@theme/theme.module';
import { LayoutRoutingModule } from '../../components/layout/layout-routing.module';
import { RoomComponent } from './room.component';
import { RoomTypeComponent } from './room-type/room-type.component';
import { RoomRoutingModule } from './room-routing.module';
import { FormsModule as ngFormsModule } from '@angular/forms';
import { SmartTableComponent } from '../../components/tables/smart-table/smart-table.component';
import { TablesRoutingModule } from '../../components/tables/tables-routing.module';
import { Ng2SmartTableModule } from 'ng2-smart-table';
import { RoomTypeInfoComponent } from './room-type-info/room-type-info.component';
import {   NbSelectModule } from '@nebular/theme';
import { ImageViewerDialogModule } from '../common/Image-Viewer-Dialog/image-viewer-dialog.module';
import { ConfirmDialogModule } from '../common/Confirm-Dialog-Component/confirm-dialog.module';


import { RoomModule2 } from '../../branch_management/room/room.module';
import { RoomApprovalComponent } from './room-approval/room-approval.component';
import { RoomPricingComponent } from './room-pricing/room-pricing.component';
import { DropdownModule } from 'primeng/dropdown';
import { UnitSelectorCellModule } from '../common/Unit-Selector-Cell/unit-selector-cell.module';
import { RoomTypeInfo2Component } from './room-type-info/room-type-info2.component';
import { RoomTypeInfo3Component } from './room-type-info/room-type-info3.component';
@NgModule({
  declarations: [
    RoomComponent,
    RoomTypeComponent,
RoomTypeInfoComponent,
RoomApprovalComponent,
RoomPricingComponent,
RoomTypeInfo2Component,
RoomTypeInfo3Component
],
  imports: [
    UnitSelectorCellModule,
      DropdownModule, // ✅ Thêm dòng này
    RoomModule2,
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
    RoomRoutingModule,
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
    RoomRoutingModule,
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
export class RoomModule { }
