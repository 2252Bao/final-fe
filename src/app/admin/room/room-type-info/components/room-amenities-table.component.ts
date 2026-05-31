import { Component, Input, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

@Component({
  selector: 'ngx-room-amenities-table',
  template: `<ng2-smart-table [settings]="settings" [source]="source"></ng2-smart-table>`,
})
export class RoomAmenitiesTableComponent implements OnInit {
  @Input() source!: LocalDataSource;
  @Input() amenities: string[] = [];

  settings: any = {
    actions: { add: true, edit: true, delete: true },
    add: {
      confirmCreate: true,
    },
    edit: {
      confirmSave: true,
    },
    delete: {
      confirmDelete: true,
    },
    columns: {
      stt: { title: 'STT', type: 'number', editable: false, addable: false },
      name: {
        title: 'Tên tiện nghi',
        type: 'html',
        editor: {
          type: 'list',
          config: { list: [] },
        },
      },
    },
  };

  ngOnInit() {
    this.settings.columns.name.editor.config.list = this.amenities.map(x => ({
      value: x,
      title: x,
    }));
  }
}
