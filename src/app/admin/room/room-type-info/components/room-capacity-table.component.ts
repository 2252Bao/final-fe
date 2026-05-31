import { Component, Input } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

@Component({
  selector: 'ngx-room-capacity-table',
  template: `<ng2-smart-table [settings]="settings" [source]="source"></ng2-smart-table>`,
})
export class RoomCapacityTableComponent {
  @Input() source!: LocalDataSource;

  settings = {
    actions: { add: false, edit: true, delete: false },
    edit: {
      confirmSave: true,
    },
    columns: {
      type: { title: '', editable: false, type: 'string', filter: false },
      quantity: {
        title: '',
        type: 'number',
        filter: false,
        valuePrepareFunction: (value: any, row: any) => {
          return row.type === 'Diện tích' ? `${value} m²` : value;
        },
        editor: { type: 'input', config: { inputType: 'number' } },
      },
      note: { title: 'Ghi chú', type: 'string', filter: false },
    },
  };
}
