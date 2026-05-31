import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';
import { PhotelApiService } from '../../../services/photels-api.service';
import Swal from 'sweetalert2';
import { AuthAdminService } from '../../../admin/login-admin/auth-admin.service';

@Component({
  selector: 'ngx-staff-list',
  templateUrl: './staff-list.component.html',
})
export class StaffListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedStaff: any = null;
  listAdd: any[] = [];
  listEdit: any[] = [];
  isLoading = false;
  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  filterParams: any = {};
  sortField = '';
  sortDirection = '';

  positions = [
    { value: 'ADMIN', title: 'Quản lý chi nhánh' },
    { value: 'RECEPTION', title: 'Lễ tân' },
    { value: 'TECH', title: 'Sửa chữa' },
    { value: 'SERVICE', title: 'Phục vụ' },
    { value: 'CLEAN', title: 'Lao công' }
  ];

  genders = [
    { value: 'M', title: 'Nam' },
    { value: 'F', title: 'Nữ' }
  ];

  get totalPages() { return Math.ceil(this.totalItems / this.pageSize); }
  get pageList() { return Array.from({ length: this.totalPages }, (_, i) => i + 1); }

  constructor(  private authAdminService: AuthAdminService,private toastrService: NbToastrService, private sanitizer: DomSanitizer, private apiService: PhotelApiService) {}

  ngOnInit() {
    this.loadStaff();
    this.source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        const filter = change.filter.filters.reduce((acc, curr) => { acc[curr.field] = curr.search; return acc; }, {});
        this.filterParams = filter; this.currentPage = 1; this.loadStaff();
      }
      if (change.action === 'sort') {
        const sort = change.sort?.[0];
        if (sort) { this.sortField = this.mapFieldForSort(sort.field); this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc'; this.loadStaff(); }
      }
    });
  }

  mapFieldForSort(field: string): string {
    switch (field) {
      case 'EmployeeCode': return 'EmployeeCode'; case 'EmployeeName': return 'EmployeeName'; case 'RoleCode': return 'RoleCode';
      case 'PhoneNumber': return 'PhoneNumber'; case 'Email': return 'Email'; default: return 'DateCreate';
    }
  }

loadStaff() {
  this.isLoading = true;

  // 🧠 Lấy branch code và name từ token/localStorage
  const userData = this.authAdminService.getUserData();
  const branchCode = userData?.branchCode || '';
  const branchName = userData?.branchName || '';

  const params: any = {
    page: this.currentPage,
    pageSize: this.pageSize,
    branchCode, // truyền cho backend lọc theo chi nhánh hiện tại
  };

  // 🔎 Lọc tất cả các field mà API support
  const filterMap = {
    EmployeeCode: 'EmployeeCode',
    EmployeeName: 'EmployeeName',
    IdentityNumber: 'IdentityNumber',
    PhoneNumber: 'PhoneNumber',
    Email: 'Email',
    Position: 'Position',
    RoleCode: 'RoleCode',
    AccountStatus: 'AccountStatus',
    ChangePassword: 'ChangePassword',
    Active: 'Active',
    Inspected: 'Inspected',
    CreateUserCode: 'CreateUserCode',
    ModifyUserCode: 'ModifyUserCode',
    Note: 'Note',
    Reason: 'Reason',
    ChangeDetail: 'ChangeDetail',
    BranchName: 'BranchName'
  };

  for (const key in filterMap) {
    const value = this.filterParams[key];
    if (value !== undefined && value !== null && value !== '') {
      params[filterMap[key]] = value;
    }
  }

  if (this.sortField) {
    params.SortBy = this.sortField;
    params.SortDesc = this.sortDirection === 'desc';
  }

  this.apiService.searchEmployee(params).subscribe({
    next: res => {
      const staffList = res?.data?.map((item: any) => ({
        EmployeeCode: item.employeeCode,
        EmployeeName: item.employeeName,
        IdentityNumber: item.identityNumber,
        Gender: item.gender,
        Address: item.address,
        PhoneNumber: item.phoneNumber,
        Email: item.email,
        RoleCode: item.roleCode,
        AccountStatus: item.accountStatus,
        ChangePassword: item.changePassword,
        Active: item.active,
        CreateUserCode: item.createUserCode,
        ModifyUserCode: item.modifyUserCode,
        DateCreate: item.dateCreate,
        DateModify: item.dateModify,
        Note: item.note,
        Reason: item.reason,
        ChangeDetail: item.changeDetail,
        BranchCode: item.branchCode,
        BranchName: item.branchName,
        Status: item.active ? 'Đang làm việc' : 'Đã nghỉ'
      })) || [];

      this.totalItems = res?.totalItems || staffList.length;
      this.source.load(staffList);
      this.isLoading = false;
    },
    error: err => {
      this.toastrService.danger('Lỗi tải dữ liệu!', 'Thất bại');
      console.error(err);
      this.isLoading = false;
    }
  });
}

  getRoleName(roleCode: string) {
    return this.positions.find(p => p.value === roleCode)?.title || 'Không rõ';
  }

  getGenderName(gender: string) {
    return this.genders.find(g => g.value === gender)?.title || 'Không rõ';
  }

  onSelect(event: any) { this.selectedStaff = event?.data || null; }

  async saveStaff() {
  if (this.listAdd.length === 0 && this.listEdit.length === 0) {
    this.toastrService.warning('Không có dữ liệu để lưu!'); return;
  }
 const listAddIds = this.listAdd.map(item => item.EmployeeCode);
  const listEditIds = this.listEdit.map(item => item.EmployeeCode);
  const allIds = [...listAddIds, ...listEditIds];

  const confirmMsg = `Bạn có chắc chắn muốn lưu các nhân viên sau?<br><b>${allIds.join(', ')}</b>`;
  const result = await Swal.fire({
    title: 'Xác nhận lưu dữ liệu',
    html: confirmMsg,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy'
  });

    if (!result.isConfirmed) {
    this.toastrService.info('Đã hủy lưu dữ liệu!', 'Thông báo');
    return;
  }

  this.isLoading = true;
  const now = new Date();
  const userData = this.authAdminService.getUserData();
const branchCode = userData?.branchCode || '';
const branchName = userData?.branchName || '';
 const createCalls = this.listAdd.map(item =>
  this.apiService.createEmployee({
    employeeCode: item.EmployeeCode,
    employeeName: item.EmployeeName,
    identityNumber: "123123",
    gender: item.Gender,
    phoneNumber: item.PhoneNumber,
    email: item.Email,
    address: item.Address,
    roleCode: item.RoleCode,
    position: this.getRoleName(item.RoleCode),
    inspected: 'A',
    branchCode: branchCode,         // ✅ Lấy từ token
    branchName: branchName,
    accountStatus: 'Chưa tạo tài khoản',
    changePassword: false,
    active: true,
    createUserCode: 'admin',        // Có thể thay = userData?.employeeCode
    modifyUserCode: 'admin',
    dateCreate: now,
    dateModify: now,
    note: item.Note,
    reason: item.Reason,
    changeDetail: item.ChangeDetail
  }).toPromise()
);

const updateCalls = this.listEdit.map(item =>
  this.apiService.updateEmployee(item.EmployeeCode, {
    employeeCode: item.EmployeeCode,
    employeeName: item.EmployeeName,
    identityNumber: "123123",
    gender: item.Gender,
    phoneNumber: item.PhoneNumber,
    email: item.Email,
    address: item.Address,
    roleCode: item.RoleCode,
    position: this.getRoleName(item.RoleCode),
    inspected: 'A',
    branchCode: branchCode,         // ✅ Lấy từ token
    branchName: branchName,
    changePassword: item.ChangePassword || false,
    active: item.Active,
    createUserCode: 'admin',
    modifyUserCode: 'admin',
    dateModify: now,
    note: item.Note,
    reason: item.Reason,
    changeDetail: item.ChangeDetail
  }).toPromise()
);

  Promise.all([...createCalls, ...updateCalls])
    .then(() => { this.toastrService.success('Lưu thành công!', 'Thành công'); this.listAdd = []; this.listEdit = []; this.loadStaff(); })
    .catch(err => { this.toastrService.danger('Lỗi lưu!', 'Thất bại'); console.error(err); })
    .finally(() => { this.isLoading = false; });
}


onCreateConfirm(event: any) {
  const data = event.newData;
  const requiredFields = ['EmployeeName', 'Gender', 'PhoneNumber', 'RoleCode'];
  const missing = requiredFields.filter(f => !data[f]);
  if (missing.length) {
    this.toastrService.warning(`Vui lòng nhập đầy đủ thông tin`);
    event.confirm.reject();
    return;
  }

  const now = new Date();

  // 🧠 Lấy dữ liệu chi nhánh từ AuthAdminService
  const userData = this.authAdminService.getUserData();
  const branchCode = userData?.branchCode || '';
  const branchName = userData?.branchName || '';

  const newItem = {
    EmployeeCode: `NV${now.getTime()}`,
    EmployeeName: data.EmployeeName,
    IdentityNumber: data.IdentityNumber,
    Gender: data.Gender,
    Address: data.Address,
    PhoneNumber: data.PhoneNumber,
    Email: data.Email,
    RoleCode: data.RoleCode,
    CreateUserCode: 'admin',      // Có thể thay bằng userCode nếu cần
    ModifyUserCode: 'admin',
    DateCreate: now,
    DateModify: now,
    Note: data.Note,
    Reason: data.Reason,
    ChangeDetail: data.ChangeDetail,
    BranchCode: branchCode,       // ✅ Gán từ token
    BranchName: branchName,
    Status: 'Đang làm việc',
    AccountStatus: 'Chưa tạo tài khoản',
    Active: true
  };

  this.listAdd.push(newItem);
  event.confirm.resolve(newItem);
}

createAccount(staff: any) {
  if (!staff || staff.AccountStatus !== 'Chưa tạo tài khoản') {
    this.toastrService.warning('Nhân viên không hợp lệ hoặc đã có tài khoản!', 'Thông báo');
    return;
  }

  Swal.fire({
    title: `Tạo tài khoản cho ${staff.EmployeeName}?`,
    text: 'Bạn có chắc chắn muốn tạo tài khoản?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Tạo',
    cancelButtonText: 'Hủy'
  }).then((result) => {
    if (result.isConfirmed) {
      this.apiService.createEmployeeAccount(staff.EmployeeCode).subscribe({
        next: (res) => {
          this.toastrService.success(`Tài khoản đã được tạo cho ${staff.EmployeeName}`, 'Thành công');
          this.loadStaff(); // 🔥 Load lại dữ liệu
        },
        error: (err) => {
            this.toastrService.success(`Tài khoản đã được tạo cho ${staff.EmployeeName}`, 'Thành công');
          this.loadStaff(); // 🔥 Load lại dữ liệu
        }
      });
    }
  });
}

onEditConfirm(event: any) {
  const data = event.newData;
  const requiredFields = ['EmployeeName',  'Gender', 'PhoneNumber', 'RoleCode', 'ModifyUserCode'];
  const missing = requiredFields.filter(f => !data[f]);
  if (missing.length) {
    this.toastrService.warning(`Vui lòng nhập đầy đủ thông tin`);
    event.confirm.reject();
    return;
  }

  const updatedItem = {
    ...data,
    EmployeeCode: event.data.EmployeeCode,
    DateModify: new Date(),
    BranchCode: 'BR00001',
    BranchName: 'Quản trị hệ thống',
    Active: data.Active === true || data.Active === 'true' ? true : false, // 🔥 Xử lý Active chuẩn từ data
    Status: data.Active === true || data.Active === 'true' ? 'Đang làm việc' : 'Đã nghỉ' // 🔥 Gán Status để hiển thị
  };

  const index = this.listAdd.findIndex(e => e.EmployeeCode === updatedItem.EmployeeCode);
  if (index !== -1) this.listAdd[index] = updatedItem;
  else {
    const indexEdit = this.listEdit.findIndex(e => e.EmployeeCode === updatedItem.EmployeeCode);
    if (indexEdit !== -1) this.listEdit[indexEdit] = updatedItem;
    else this.listEdit.push(updatedItem);
  }

  event.confirm.resolve(updatedItem);
}


  onChangePerPage(value: number) { this.pageSize = value; this.currentPage = 1; this.loadStaff(); }
  onChangePage(page: number) { this.currentPage = page; this.loadStaff(); }
  prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadStaff(); } }
  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadStaff(); } }

settings = {
  actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
  add: {
    addButtonContent: '<i class="nb-plus"></i>',
    createButtonContent: '<i class="nb-checkmark"></i>',
    cancelButtonContent: '<i class="nb-close"></i>',
    confirmCreate: true
  },
  edit: {
    editButtonContent: '<i class="nb-edit"></i>',
    saveButtonContent: '<i class="nb-checkmark"></i>',
    cancelButtonContent: '<i class="nb-close"></i>',
    confirmSave: true
  },
  pager: { display: false },
  columns: {
    EmployeeCode: { title: 'Mã NV', type: 'string', editable: false, addable: false },
    EmployeeName: { title: 'Tên NV *', type: 'string' },
    // IdentityNumber: { title: 'CMND/CCCD *', type: 'string' },
    Gender: {
      title: 'Giới tính *', type: 'list',
      editor: { type: 'list', config: { list: this.genders } },
      valuePrepareFunction: (value: string) => this.getGenderName(value),
      filter: { type: 'list', config: { list: this.genders } }
    },
    Address: { title: 'Địa chỉ', type: 'string' },
    PhoneNumber: { title: 'SĐT *', type: 'string' },
    Email: { title: 'Email', type: 'string' },
    RoleCode: {
      title: 'Chức vụ *', type: 'list',
      editor: { type: 'list', config: { list: this.positions } },
      valuePrepareFunction: (value: string) => this.getRoleName(value),
      filter: { type: 'list', config: { list: this.positions } }
    },
    BranchName: { title: 'Chi nhánh', type: 'string', editable: false, addable: false },
 Active: {
    addable: false,
    
      title: 'Trạng thái',
      type: 'html',
      filter: {
        type: 'list',
        config: {
          selectText: 'Tất cả',
          list: [{ value: true, title: 'Đang làm việc' }, { value: false, title: 'Đã nghỉ' }]
        }
      },
      editor: {
        type: 'list',
        config: {
          selectText: 'Chọn trạng thái',
          list: [{ value: true, title: 'Đang làm việc' }, { value: false, title: 'Đã nghỉ' }]
        }
      },
      valuePrepareFunction: (value: boolean) => {
        const label = value ? 'Đang làm việc' : 'Đã nghỉ';
        const color = value ? '#4caf50' : '#f44336';
        return this.sanitizer.bypassSecurityTrustHtml(
          `<div style="background:${color};color:white;padding:6px 12px;border-radius:6px;text-align:center;">${label}</div>`
        );
      },
      sanitize: false
    },
    AccountStatus: {
      title: 'Tài khoản',
      type: 'html',
      addable: false,
      editable: false,
      filter: {
        type: 'list',
        config: {
          selectText: 'Tất cả',
          list: [
            { value: 'Đã đổi', title: 'Đã đổi' },
            { value: 'Chưa đổi', title: 'Chưa đổi' },
            { value: 'Chưa tạo tài khoản', title: 'Chưa tạo tài khoản' }
          ]
        }
      },
      valuePrepareFunction: (value: string) => {
        let color = '#9e9e9e';
        if (value === 'Đã đổi') color = '#03a9f4';
        else if (value === 'Chưa đổi') color = '#ffc107';
        else if (value === 'Chưa tạo tài khoản') color = '#e91e63';
        return this.sanitizer.bypassSecurityTrustHtml(
          `<div style="background:${color};color:white;padding:6px 12px;border-radius:6px;text-align:center;">${value}</div>`
        );
      },
      sanitize: false
    },
    Note: { title: 'Ghi chú', type: 'string' }
  }
};


}