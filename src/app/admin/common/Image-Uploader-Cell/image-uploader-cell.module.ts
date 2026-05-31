import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NbButtonModule, NbIconModule } from '@nebular/theme';
import { ImageUploaderCellComponent } from './image-uploader-cell.component';


@NgModule({
  declarations: [ImageUploaderCellComponent],
  imports: [
    CommonModule,
    NbButtonModule,
    NbIconModule,
  ],
  exports: [ImageUploaderCellComponent], // 👈 export ra để module khác dùng
})
export class ImageUploaderCellModule {}
