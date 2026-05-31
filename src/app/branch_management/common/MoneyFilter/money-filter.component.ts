import { Component, OnInit } from '@angular/core';
import { DefaultFilter } from 'ng2-smart-table';
import { NbDialogService } from '@nebular/theme';
import { PriceRangeDialogComponent } from './price-range-dialog.component';

@Component({
  selector: 'ngx-money-filter',
  template: `
    <div class="money-filter-container">
      <input
        nbInput
        fullWidth
        readonly
        [value]="displayText"
        placeholder="Chọn khoảng"
        (click)="openDialog()"
      />
      <button
        *ngIf="displayText"
        nbButton
        size="tiny"
        status="danger"
        (click)="clearFilter()"
        class="icon-btn"
        title="Xóa lọc"
        type="button"
      >
        🗑
      </button>
    </div>
  `,
  styles: [`
    .money-filter-container {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    input[nbInput] {
      cursor: pointer;
    }
    .icon-btn {
      padding: 0 6px;
      height: 28px;
      min-width: 28px;
    }
  `]
})
export class MoneyFilterComponent extends DefaultFilter implements OnInit {
  min = 0;
  max = 10000000;  // fallback
  valueMin = 0;
  valueMax = this.max;
  displayText = '';
  normal = false;   // 🔥 Biến mới

  constructor(private dialogService: NbDialogService) {
    super();
  }

  ngOnInit(): void {
    const config = this.column?.filter?.config;
    if (config) {
      if (typeof config.max === 'number' && !isNaN(config.max)) {
        this.max = config.max;
        this.valueMax = config.max;
      }
      if (config.normal === true) {
        this.normal = true;  // 🔥 Nhận từ config
      }
    }
    if (this.valueMax > this.max) {
      this.valueMax = this.max;
    }
  }

  openDialog(): void {
    this.dialogService.open(PriceRangeDialogComponent, {
      context: {
        min: this.min,
        max: this.max,
        valueMin: this.valueMin,
        valueMax: this.valueMax,
      },
    }).onClose.subscribe((result) => {
      if (result?.valueMin != null && result?.valueMax != null) {
        this.valueMin = result.valueMin;
        this.valueMax = result.valueMax;
        this.displayText = this.normal
          ? `${this.valueMin} - ${this.valueMax}`     // 🔥 Nếu normal thì không format
          : `${this.formatVND(this.valueMin)} - ${this.formatVND(this.valueMax)}`;
        this.query = `${this.valueMin}|${this.valueMax}`;
        this.setFilter();
      }
    });
  }

  clearFilter(): void {
    this.valueMin = this.min;
    this.valueMax = this.max;
    this.displayText = '';
    this.query = '';
    this.setFilter();
  }

  formatVND(value: number): string {
    return value.toLocaleString('vi-VN') + ' đ';
  }
}
