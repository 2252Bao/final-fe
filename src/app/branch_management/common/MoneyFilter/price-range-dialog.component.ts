import { Component, Input } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-price-range-dialog',
  templateUrl: './price-range-dialog.component.html',
  styleUrls: ['./price-range-dialog.component.scss']
})
export class PriceRangeDialogComponent {
  @Input() min: number = 0;
  @Input() max: number = 10000000;
  @Input() valueMin: number = 0;
  @Input() valueMax: number = this.max;

  constructor(protected dialogRef: NbDialogRef<PriceRangeDialogComponent>) {}

  onConfirm() {
    this.dialogRef.close({
      valueMin: this.valueMin,
      valueMax: this.valueMax,
    });
  }

  onCancel() {
    this.dialogRef.close();
  }
}
