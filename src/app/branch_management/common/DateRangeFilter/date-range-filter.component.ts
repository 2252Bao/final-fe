import { Component } from '@angular/core';
import { DefaultFilter } from 'ng2-smart-table';

@Component({
  selector: 'ngx-date-range-filter',
  template: `
    <div class="range-container">
      <input
        nbInput
        fullWidth
        placeholder="Từ ngày - đến ngày"
        [nbDatepicker]="rangePicker"
        [(ngModel)]="dateRange"
        (ngModelChange)="onRangeChange()"
        (click)="resetBeforeOpen()"
      />
      <nb-rangepicker #rangePicker></nb-rangepicker>

      <button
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
    .range-container {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 250px;
    }

    input[nbInput] {
      flex: 1;
    }

    .icon-btn {
      padding: 0 6px;
      height: 28px;
    }
  `],
})
export class DateRangeFilterComponent extends DefaultFilter {
  dateRange: { start: Date; end: Date } | null = null;

  onRangeChange(): void {
    if (this.dateRange?.start && this.dateRange?.end) {
      const from = new Date(this.dateRange.start);
      const to = new Date(this.dateRange.end);


      this.query = `${this.formatDate(from)}|${this.formatDate(to)}`;
    } else {
      this.query = '';
    }
    this.setFilter();
  }

  clearFilter(): void {
    this.dateRange = null;
    this.query = '';
    this.setFilter();
  }

  resetBeforeOpen(): void {
    this.dateRange = null;
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  ngOnChanges() {
    console.log("HELLO")
  }
}
