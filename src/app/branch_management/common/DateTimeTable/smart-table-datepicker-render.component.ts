import { Component, Input } from '@angular/core';
import { ViewCell } from 'ng2-smart-table';

@Component({
  selector: 'ngx-smart-table-datepicker-render',
  template: `<span>{{ renderValue }}</span>`,
})
export class SmartTableDatepickerRenderComponent implements ViewCell {
  renderValue: string = '';

  @Input() value: any;
  @Input() rowData: any;

  ngOnInit() {
    this.renderValue = this.formatDate(this.value);
  }

  formatDate(value: string): string {
    if (!value || typeof value !== 'string') return '';

    // Validate format: YYYY-MM-DD
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) return value;

    // Try to parse from Date object or other format
    const date = new Date(value);
    if (isNaN(date.getTime())) return '';

    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
