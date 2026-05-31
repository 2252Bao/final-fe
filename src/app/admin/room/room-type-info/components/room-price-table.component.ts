import { Component, Input } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

@Component({
  selector: 'ngx-room-price-table',
  template: `<ng2-smart-table [settings]="settings" [source]="source"></ng2-smart-table>`,
})
export class RoomPriceTableComponent {
  @Input() source!: LocalDataSource;

  formatCurrency(value: number): string {
    return value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
  }

  settings = {
    actions: { add: false, edit: true, delete: false },
    edit: {
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
      confirmSave: true,
    },
    columns: {
      type: { title: 'Loại giá', type: 'string', editable: false },
      original: {
        title: 'Giá gốc',
        type: 'number',
        valuePrepareFunction: (value: number, row: any) => {
          const isExtra = row.type.includes('Phụ thu');
          return isExtra ? `${this.formatCurrency(value)} /giờ` : this.formatCurrency(value);
        },
      },
      discount: {
        title: 'Giá giảm',
        type: 'number',
        valuePrepareFunction: (value: number, row: any) => {
          const isExtra = row.type.includes('Phụ thu');
          return isExtra ? `${this.formatCurrency(value)} /giờ` : this.formatCurrency(value);
        },
      },
    },
  };
}
