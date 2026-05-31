import { Component, Input, OnInit } from '@angular/core';
import { DefaultEditor } from 'ng2-smart-table';

@Component({
  selector: 'ngx-unit-selector-cell',
  template: `
    <ng-select
      [items]="unitOptions"
      bindLabel="title"
      bindValue="value"
      [(ngModel)]="selected"
      [searchable]="true"
      [clearable]="false"
      [virtualScroll]="true"
      [dropdownPosition]="'bottom'"
      (change)="onSelectedChange($event)">
    </ng-select>
  `,
  styles: [`
    :host { display: block; width: 100%; }

   ng-select {
      width: 100%;
      border: 2px solid #ccc;                /* Viền mặc định */
      border-radius: 8px;                    /* Bo góc */
      padding: 4px;
      transition: border-color 0.3s, box-shadow 0.3s;
    }
    ::ng-deep .ng-dropdown-panel {
  background-color: white;            /* Nền dropdown trắng */
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
  border-radius: 4px;
  position: absolute;                /* Đè lên các phần tử khác */
  z-index: 9999;                     /* Ưu tiên hiển thị */
  margin-top: 5px;                   /* Thấp xuống 1 chút */
  max-height: 400px;                 /* Tăng chiều cao tối đa */
}

    ::ng-deep .ng-dropdown-panel .ng-option {
      padding: 10px;                     /* Tăng khoảng cách item */
      line-height: 1.5;                  /* Dãn dòng */
      transition: background-color 0.3s;
    }

    ::ng-deep .ng-dropdown-panel .ng-option:hover {
      background-color: #f0f0f0;         /* Màu nền hover */
    }

    ::ng-deep .ng-dropdown-panel .ng-option-selected {
      background-color: #e0e0e0;         /* Màu nền item được chọn */
    }
  `]
})
export class UnitSelectorCellComponent extends DefaultEditor implements OnInit {
  @Input() cell: any;
  unitOptions: { value: string, title: string }[] = [];
  selected: string;

  ngOnInit() {
    this.unitOptions = this.cell.getColumn().editor.config.list || [];
    this.selected = this.cell.getValue();
  }

  onSelectedChange(value: any) {
    this.cell.newValue = value;
    console.log(value)
  }
}
