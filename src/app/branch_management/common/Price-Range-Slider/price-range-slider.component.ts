import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'ngx-price-range-slider',
  templateUrl: './price-range-slider.component.html',
  styleUrls: ['./price-range-slider.component.scss']
})
export class PriceRangeSliderComponent implements OnInit, OnChanges {
  @Input() min: number = 0;
  @Input() max?: number;
  @Input() valueMin: number = 0;
  @Input() valueMax: number = 10000000;

  @Output() valueMinChange = new EventEmitter<number>();
  @Output() valueMaxChange = new EventEmitter<number>();

  draggingMin = false;
  draggingMax = false;

  ngOnInit(): void {
    // Gán mặc định nếu chưa nhận max
    if (this.max == null) {
      this.max = 10000000;
    }

    this.ensureValueInRange();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['max'] && !changes['max'].firstChange) {
      if (this.max == null) {
        this.max = 10000000;
      }
      this.ensureValueInRange();
    }
  }

  ensureValueInRange(): void {
    // Đảm bảo valueMin, valueMax nằm trong khoảng [min, max]
    if (this.valueMin < this.min) {
      this.valueMin = this.min;
      this.valueMinChange.emit(this.valueMin);
    }
    if (this.valueMax > this.max!) {
      this.valueMax = this.max!;
      this.valueMaxChange.emit(this.valueMax);
    }
  }

  onMinChange(e: any) {
    const val = +e.target.value;
    if (!isNaN(val)) {
      this.valueMin = Math.min(val, this.valueMax);
      this.valueMinChange.emit(this.valueMin);
    }
  }

  onMaxChange(e: any) {
    const val = +e.target.value;
    if (!isNaN(val)) {
      this.valueMax = Math.max(val, this.valueMin);
      this.valueMaxChange.emit(this.valueMax);
    }
  }

  getMinPercent(): number {
    return ((this.valueMin - this.min) / (this.max! - this.min)) * 100;
  }

  getMaxPercent(): number {
    return ((this.valueMax - this.min) / (this.max! - this.min)) * 100;
  }

  getRangePercent(): number {
    return ((this.valueMax - this.valueMin) / (this.max! - this.min)) * 100;
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab', 'Delete'];
    if (!allowedKeys.includes(event.key) && !/^[0-9]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  formatVND(value: number): string {
    return value.toLocaleString('vi-VN') + ' đ';
  }
}
