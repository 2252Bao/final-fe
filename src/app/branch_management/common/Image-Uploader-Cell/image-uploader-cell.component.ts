import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'ngx-image-uploader-cell',
  templateUrl: './image-uploader-cell.component.html',
  styleUrls: ['./image-uploader-cell.component.scss'],
})
export class ImageUploaderCellComponent implements OnInit {
  @Input() value: string | string[] = [];
  @Input() rowData: any;

  images: string[] = [];
  isEditing = false;

  ngOnInit(): void {
    this.images = Array.isArray(this.value) ? this.value : [this.value];

    // Check nếu đang ở chế độ edit (ng2-smart-table sẽ set rowData.__isEditing)
    this.isEditing = !!this.rowData?.__isEditing;
  }

  removeImage(index: number) {
    if (this.isEditing) {
      this.images.splice(index, 1);
    }
  }
}
