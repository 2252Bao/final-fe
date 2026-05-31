import { Component, OnInit } from '@angular/core';
import { DefaultEditor } from 'ng2-smart-table';

@Component({
  selector: 'ngx-smart-table-datepicker',
  template: `
    <input
      nbInput
      [nbDatepicker]="datepicker"
      placeholder="Chọn ngày"
      [(ngModel)]="dateValue"
      (ngModelChange)="onDateChange($event)"
    />
    <nb-datepicker #datepicker></nb-datepicker>
  `,
  styles: [`input { width: 100%; }`],
})
export class SmartTableDatepickerComponent extends DefaultEditor implements OnInit {
  dateValue: Date | null;

  ngOnInit(): void {
    const rawValue = this.cell.getValue?.() ?? this.cell.newValue ?? '';

    if (typeof rawValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawValue)) {
      const [y, m, d] = rawValue.split('-').map(Number);
      const parsed = new Date(y, m - 1, d);
      if (!isNaN(parsed.getTime())) {
        this.dateValue = parsed;
        return;
      }
    }

    this.dateValue = null;
  }

  onDateChange(value: Date): void {
    if (!(value instanceof Date) || isNaN(value.getTime())) {
      this.cell.newValue = '';
      return;
    }

    this.dateValue = value;
    this.cell.newValue = this.formatDate(value);
  }

  formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
