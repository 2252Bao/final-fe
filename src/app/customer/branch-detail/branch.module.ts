import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import {
  NbCardModule,
  NbIconModule,
  NbButtonModule,
  NbInputModule,
  NbSelectModule,
  NbToastrModule,
  NbDialogModule,
} from '@nebular/theme';

import { Ng2SmartTableModule } from 'ng2-smart-table';
import { ThemeModule } from '../../@theme/theme.module';

import { BranchComponent } from './branch.component';
import { BranchRoutingModule } from './branch-routing.module';



import { BranchDetailComponent } from './branch-detail.component';
import { ConfirmDialogModule } from '../../branch_management/common/Confirm-Dialog-Component/confirm-dialog.module';
import { ImageViewerDialogModule } from '../../branch_management/common/Image-Viewer-Dialog/image-viewer-dialog.module';

@NgModule({
  declarations: [
    BranchComponent,
    BranchDetailComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,

    // Nebular
    NbCardModule,
    NbIconModule,
    NbButtonModule,
    NbInputModule,
    NbSelectModule,
    NbToastrModule.forRoot(),
    NbDialogModule.forChild(),

    // Smart table
    Ng2SmartTableModule,

    // Custom modules
    ThemeModule,
    BranchRoutingModule,
    ConfirmDialogModule,
    ImageViewerDialogModule,
  ]
})
export class BranchModule {}
