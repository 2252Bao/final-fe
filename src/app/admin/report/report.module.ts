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
import { BranchRevenueReportComponent } from './branch-revenue/branch-revenue-report.component';
import { ReportComponent } from './report.component';
import { ReportRoutingModule } from './report-routing.module';
import { BookingReportComponent } from './booking-report/booking-report.component';
import { CustomerReportComponent } from './customer-report/customer-report.component';


@NgModule({
  declarations: [
  BranchRevenueReportComponent,
ReportComponent,
BookingReportComponent,
CustomerReportComponent],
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
   ReportRoutingModule,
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
export class ReportModule { }
