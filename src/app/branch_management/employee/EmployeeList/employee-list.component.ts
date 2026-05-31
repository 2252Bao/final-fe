import { Component } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

@Component({
  selector: 'ngx-employee-list',
  templateUrl: './employee-list.component.html',
  //styleUrls: ['./employee-list.component.scss'],
})
export class EmployeeListComponent {
  source: LocalDataSource = new LocalDataSource();
  selectedEmployee: any = null;

  employees = Array.from({ length: 20 }, (_, i) => ({
    code: `NV${(i + 1).toString().padStart(3, '0')}`,
    role: ['Lễ tân', 'Quản lý', 'Kế toán'][i % 3],
    phone: `090${Math.floor(1000000 + Math.random() * 8999999)}`,
    email: `user${i + 1}@hotel.com`,
    address: `Số ${i + 1} đường ABC, Q.${(i % 12) + 1}, TP.HCM`,
  }));

  constructor() {
    this.source.load(this.employees);
  }

  settings = {
    actions: false,
    pager: {
      display: true,
      perPage: 10,
    },
    columns: {
      code: { title: 'Mã nhân viên', type: 'string' },
      role: { title: 'Chức vụ', type: 'string' },
      phone: { title: 'Số điện thoại', type: 'string' },
      email: { title: 'Email', type: 'string' },
      address: { title: 'Địa chỉ', type: 'string' },
    },
  };

  onRowSelect(event: any): void {
    this.selectedEmployee = event.data;
  }

  editPermission(): void {
    if (this.selectedEmployee) {
      console.log('Chỉnh sửa quyền cho:', this.selectedEmployee.code);
      // Điều hướng hoặc mở dialog ở đây
    }
  }
}
