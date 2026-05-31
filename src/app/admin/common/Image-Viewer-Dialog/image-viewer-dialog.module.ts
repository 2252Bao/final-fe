import { NbButtonModule, NbDialogModule, NbIconModule } from '@nebular/theme';
import { ImageViewerDialogComponent } from './image-viewer-dialog.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

@NgModule({
  declarations: [
   
    ImageViewerDialogComponent,
  ],
  imports: [
    NbDialogModule.forChild(),
    // các module khác
    CommonModule, // ✅ bắt buộc để dùng *ngIf, *ngFor, etc.
    NbButtonModule,
    NbIconModule,
  ],
})
export class ImageViewerDialogModule {}
