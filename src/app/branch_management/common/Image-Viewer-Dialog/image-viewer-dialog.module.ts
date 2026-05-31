import { NbDialogModule } from '@nebular/theme';
import { ImageViewerDialogComponent } from './image-viewer-dialog.component';
import { NgModule } from '@angular/core';

@NgModule({
  declarations: [
   
    ImageViewerDialogComponent,
  ],
  imports: [
    NbDialogModule.forChild(),
    // các module khác
  ],
})
export class ImageViewerDialogModule {}
