import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import {
  NbAccordionModule,
  NbButtonModule,
  NbCardModule,
  NbIconModule,
  NbInputModule,
  NbListModule,
  NbMenuModule,
  NbPopoverModule,
  NbRouteTabsetModule,
  NbStepperModule,
  NbTabsetModule,
  NbTreeGridModule,
  NbUserModule,
  NbSelectModule,
} from '@nebular/theme';

import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Ng2SmartTableModule } from 'ng2-smart-table';

import { ThemeModule } from '../../@theme/theme.module';
import { TablesRoutingModule } from '../../components/tables/tables-routing.module';
import { LayoutRoutingModule } from '../../components/layout/layout-routing.module';

import { ImageUploaderCellModule } from '../common/Image-Uploader-Cell/image-uploader-cell.module';
import { ImageViewerDialogModule } from '../common/Image-Viewer-Dialog/image-viewer-dialog.module';
import { ConfirmDialogModule } from '../common/Confirm-Dialog-Component/confirm-dialog.module';

import { StaffListComponent } from './staff-list/staff-list.component';
import { StaffComponent } from './staff.component';
import { StaffRoutingModule } from './staff-routing.module';

@NgModule({
  declarations: [
    StaffListComponent,
    StaffComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    ThemeModule,
    LayoutRoutingModule,
    TablesRoutingModule,
    StaffRoutingModule,
    Ng2SmartTableModule,

    // Nebular
    NbCardModule,
    NbTreeGridModule,
    NbIconModule,
    NbInputModule,
    NbButtonModule,
    NbListModule,
    NbMenuModule,
    NbTabsetModule,
    NbRouteTabsetModule,
    NbStepperModule,
    NbAccordionModule,
    NbUserModule,
    NbPopoverModule,
    NbSelectModule,

    // Custom shared modules
    ImageUploaderCellModule,
    ImageViewerDialogModule,
    ConfirmDialogModule,
  ],
})
export class StaffModule {}
