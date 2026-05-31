import { Component, EventEmitter, Output, OnChanges, SimpleChanges } from '@angular/core';
import { DefaultFilter } from 'ng2-smart-table';

@Component({
  selector: 'ngx-date-time-filter',
  template: `
    <div class="d-flex align-items-center">
      <ng-container *ngIf="showInput">
        <input
          nbInput
          fullWidth
          placeholder="Chọn ngày"
          fieldSize="small"
          status="primary"
          [nbDatepicker]="datepickerRef"
          [(ngModel)]="selectedDateObj"
          [ngModelOptions]="{ standalone: true }"
          (ngModelChange)="onDateChange($event)" />
        <nb-datepicker #datepickerRef format="dd/MM/yyyy"></nb-datepicker>
      </ng-container>

      <button nbButton ghost status="danger" size="small" class="ml-2" (click)="clearDate()">
        <nb-icon icon="close-outline" pack="eva"></nb-icon>
      </button>
    </div>
  `,
  styleUrls: ['./booking-date-range-filter.component.scss'],
})
export class DateTimeFilterComponent extends DefaultFilter implements OnChanges {
  selectedDateObj: Date | null = null;
  query: string = '';
  showInput = true;

  @Output() dateTimeChange = new EventEmitter<string>();

  ngOnChanges(changes: SimpleChanges): void {console.log("HELLLO")}

  onDateChange(date: Date) {
    if (date instanceof Date) {
      this.query = date.toISOString().slice(0, 10);
      this.setFilter();
      this.dateTimeChange.emit(this.query);
    }
  }

  clearDate() {
    this.selectedDateObj = null;
    this.query = '';
    this.setFilter();
    this.dateTimeChange.emit('');

    // Force remove and re-render input
    this.showInput = false;
    setTimeout(() => {
      this.showInput = true;
    }, 200);
  }

  customFilterFunction(cell: string, search: string): boolean {
    if (!search) return true;
    if (!cell) return false;

    const date = new Date(cell);
    const cellDate = date.toISOString().slice(0, 10);
    return cellDate === search;
  }
}
