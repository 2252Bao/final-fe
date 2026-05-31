import { Component, Input } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-image-viewer-dialog',
  templateUrl: './image-viewer-dialog.component.html',
  styleUrls: ['./image-viewer-dialog.component.scss'],
})
export class ImageViewerDialogComponent {
  @Input() images: string[] = [];
  @Input() index: number = 0;

  rotation = 0;

  constructor(protected dialogRef: NbDialogRef<ImageViewerDialogComponent>) {}

  get currentImage(): string {
    return this.images[this.index];
  }

  nextImage(): void {
    this.rotation = 0;
    this.index = (this.index + 1) % this.images.length;
  }

  prevImage(): void {
    this.rotation = 0;
    this.index = (this.index - 1 + this.images.length) % this.images.length;
  }

  rotate(): void {
    this.rotation = (this.rotation + 90) % 360;
  }

  close(): void {
    this.dialogRef.close();
  }
  zoom = 1;

zoomIn(): void {
  this.zoom = Math.min(this.zoom + 0.1, 3); // giới hạn zoom tối đa x3
}

zoomOut(): void {
  this.zoom = Math.max(this.zoom - 0.1, 0.3); // giới hạn zoom nhỏ nhất x0.3
}


translateX = 0;
translateY = 0;
isDragging = false;
lastX = 0;
lastY = 0;



onMouseDown(event: MouseEvent): void {
  event.preventDefault();
  this.isDragging = true;
  this.lastX = event.clientX;
  this.lastY = event.clientY;

  const onMouseMove = (e: MouseEvent) => {
    if (!this.isDragging) return;
    const deltaX = e.clientX - this.lastX;
    const deltaY = e.clientY - this.lastY;
    this.translateX += deltaX;
    this.translateY += deltaY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  };

  const onMouseUp = () => {
    this.isDragging = false;
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  };

  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
}

onWheel(event: WheelEvent): void {
  event.preventDefault();

  if (event.ctrlKey) {
    // Ctrl + scroll = zoom
    if (event.deltaY < 0) this.zoomIn();
    else this.zoomOut();
  } else {
    // scroll = rotate
    if (event.deltaY < 0) this.rotateClockwise();
    else this.rotateCounterClockwise();
  }
}

rotateClockwise(): void {
  this.rotation = (this.rotation + 15) % 360;
}

rotateCounterClockwise(): void {
  this.rotation = (this.rotation - 15 + 360) % 360;
}



}
