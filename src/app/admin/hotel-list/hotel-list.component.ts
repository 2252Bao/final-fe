import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';

import Swal from 'sweetalert2';
import { PhotelApiService } from '../../services/photels-api.service';
import { AuthAdminService } from '../login-admin/auth-admin.service';
import { Router } from '@angular/router';

@Component({
  selector: 'ngx-hotel-list',
  templateUrl: './hotel-list.component.html',
})
export class HotelListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  listAdd: any[] = [];
  listEdit: any[] = [];
  isLoading = false;
  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  filterParams: any = {};
  sortField = '';
  sortDirection = '';
  selectedBranch: any = null;  // 🌟 Thêm dòng này để lưu chi nhánh đã chọn
  get totalPages() { return Math.ceil(this.totalItems / this.pageSize); }
  get pageList() { return Array.from({ length: this.totalPages }, (_, i) => i + 1); }

  constructor(    private router: Router,

      private authAdminService: AuthAdminService,private toastrService: NbToastrService, private sanitizer: DomSanitizer, private apiService: PhotelApiService) {}

  ngOnInit(): void {
    this.loadBranches();
    this.source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        const filter = change.filter.filters.reduce((acc, curr) => { acc[curr.field] = curr.search; return acc; }, {});
        this.filterParams = filter;
        this.currentPage = 1;
        this.loadBranches();
      }
      if (change.action === 'sort') {
        const sort = change.sort?.[0];
        if (sort) {
          this.sortField = this.mapFieldForSort(sort.field);
          this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
          this.loadBranches();
        }
      }
    });
  }
onRowSelect(event: any) {
  this.selectedBranch = event.data;
}

  mapFieldForSort(field: string): string {
    switch (field) {
      case 'branchCode': return 'BranchCode';
      case 'branchName': return 'BranchName';
      case 'phoneNumber': return 'PhoneNumber';
      case 'email': return 'Email';
      case 'address': return 'Address';
      case 'description': return 'Description';
      case 'active': return 'Active';
      default: return 'DateCreate';
    }
  }

  loadBranches() {
    this.isLoading = true;
    const params: any = { page: this.currentPage, pageSize: this.pageSize };
    Object.assign(params, this.filterParams);
    if (this.sortField) { params.SortBy = this.sortField; params.SortDesc = this.sortDirection === 'desc'; }

    this.apiService.searchBranch(params).subscribe({
      next: res => {
        const branches = res?.data?.map((item: any) => ({
          branchCode: item.branchCode,
          branchName: item.branchName,
          phoneNumber: item.phoneNumber,
          email: item.email,
          address: item.address,
          description: item.description,
          active: item.active
        })) || [];
        this.totalItems = res?.totalItems || branches.length;
        this.source.load(branches);
        this.isLoading = false;
      },
      error: err => { this.toastrService.danger('Lỗi khi tải dữ liệu!', 'Thất bại'); this.isLoading = false; }
    });
  }

  async saveBranch() {
    if (this.listAdd.length === 0 && this.listEdit.length === 0) {
      this.toastrService.warning('Không có dữ liệu để lưu!', 'Thông báo'); return;
    }
 // Kiểm tra dữ liệu thiếu
  const missingNameIds = [...this.listAdd, ...this.listEdit].filter(item => !item.branchName).map(item => item.branchCode || item.id);
  if (missingNameIds.length > 0) {
    this.toastrService.warning(`Dòng thiếu Tên chi nhánh (Mã): ${missingNameIds.join(', ')}`, 'Thông báo');
    return;
  }

  const listAddIds = this.listAdd.map(item => item.branchCode || item.id);
  const listEditIds = this.listEdit.map(item => item.branchCode);
  const allIds = [...listAddIds, ...listEditIds];

  const confirmMsg = `Bạn có chắc chắn muốn lưu các chi nhánh sau?<br><b>${allIds.join(', ')}</b>`;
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
    const createCalls = this.listAdd.map(item => this.apiService.createBranch({
      branchCode: item.branchCode,
      branchName: item.branchName,
      phoneNumber: item.phoneNumber || '',
      email: item.email || '',
      address: item.address || '',
      description: item.description || '',
      hotelCode: 'DEFAULT',
      hotelType: 'Standard',
      locationUrl: '',
      latitude: 0,
      longitude: 0,
      placeId: '',
      active: item.active ?? true,
      createUserCode: 'admin',
      modifyUserCode: 'admin',
      dateCreate: now,
      dateModify: now
    }).toPromise());

    const updateCalls = this.listEdit.map(item => this.apiService.updateBranch(item.branchCode, {
      branchCode: item.branchCode,
      branchName: item.branchName,
      phoneNumber: item.phoneNumber || '',
      email: item.email || '',
      address: item.address || '',
      description: item.description || '',
      hotelCode: 'DEFAULT',
      hotelType: 'Standard',
      locationUrl: '',
      latitude: 0,
      longitude: 0,
      placeId: '',
      active: item.active ?? true,
      createUserCode: item.createUserCode || 'admin',
      dateCreate: item.dateCreate || now,
      modifyUserCode: 'admin',
      dateModify: now
    }).toPromise());

    Promise.all([...createCalls, ...updateCalls])
      .then(() => { this.toastrService.success('Lưu thành công!'); this.listAdd = []; this.listEdit = []; this.loadBranches(); })
      .catch(() => this.toastrService.danger('Lỗi lưu dữ liệu!'))
      .finally(() => this.isLoading = false);
  }

  onCreateConfirm(event: any) {
    if (!event.newData.branchName) { this.toastrService.warning('Vui lòng nhập tên chi nhánh!'); event.confirm.reject(); return; }
    const now = new Date();
    const generatedCode = `BRH${now.getTime()}`;
    const newItem = {
      branchCode: generatedCode,
      branchName: event.newData.branchName,
      phoneNumber: event.newData.phoneNumber,
      email: event.newData.email,
      address: event.newData.address,
      description: event.newData.description,
      active: true
    };
    this.listAdd.push(newItem); event.confirm.resolve(newItem);
  }
viewBranch() {
  if (!this.selectedBranch) {
    this.toastrService.warning('Vui lòng chọn chi nhánh trong bảng!', 'Thông báo');
    return;
  }

  const { branchCode, branchName } = this.selectedBranch;

  // 🌟 Lưu branchCode và branchName vào AuthAdminService
  this.authAdminService.setBranchData({ branchCode, branchName });

  // 🌟 Hiện thông báo và chuyển trang
  this.toastrService.info(`Đã chọn chi nhánh: ${branchName}`, 'Thông báo');
  this.router.navigate(['/branch/dashboard']);
}
  onSaveConfirm(event: any) {
    if (!event.newData.branchName) { this.toastrService.warning('Vui lòng nhập tên chi nhánh!'); event.confirm.reject(); return; }
    const updatedItem = { ...event.newData, branchCode: event.data.branchCode, active: event.newData.active === true || event.newData.active === 'true' };
    const index = this.listEdit.findIndex(i => i.branchCode === updatedItem.branchCode);
    if (index !== -1) this.listEdit[index] = updatedItem; else this.listEdit.push(updatedItem);
    event.confirm.resolve(updatedItem);
  }

  onChangePerPage(v: number) { this.pageSize = v; this.currentPage = 1; this.loadBranches(); }
  onChangePage(p: number) { this.currentPage = p; this.loadBranches(); }
  prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadBranches(); } }
  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadBranches(); } }

  settings = {
    actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
    add: { addButtonContent: '<i class="nb-plus"></i>', createButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmCreate: true },
    edit: { editButtonContent: '<i class="nb-edit"></i>', saveButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmSave: true },
    pager: { display: false },
    columns: {
      branchCode: { title: 'Mã chi nhánh', type: 'string', editable: false, addable: false },
      branchName: { title: 'Tên chi nhánh *', type: 'string' },
      phoneNumber: { title: 'Số điện thoại', type: 'string' },
      email: { title: 'Email', type: 'string' },
      address: { title: 'Địa chỉ', type: 'string' },
      description: { title: 'Mô tả', type: 'string' },
      active: {
        title: 'Trạng thái',
        type: 'html',
        addable: false,
        filter: {
          type: 'list',
          config: { selectText: 'Tất cả', list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngừng hoạt động' }] }
        },
        editor: {
          type: 'list',
          config: { selectText: 'Chọn trạng thái', list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngừng hoạt động' }] }
        },
        valuePrepareFunction: (value: boolean) => {
          const label = value ? 'Hoạt động' : 'Ngừng hoạt động';
          const color = value ? '#4caf50' : '#f44336';
          return this.sanitizer.bypassSecurityTrustHtml(`<div style="background:${color};color:white;padding:4px 8px;border-radius:4px;text-align:center;">${label}</div>`);
        }, sanitize: false
      }
    }
  };
}
