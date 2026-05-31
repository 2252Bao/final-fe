import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';
import Swal from 'sweetalert2';
import { PhotelApiService, ServiceUnit } from '../../../services/photels-api.service';  // Gọi service API


@Component({
  selector: 'ngx-service-unit',
  templateUrl: './service-unit.component.html',
})
export class ServiceUnitComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedUnit: any = null;
  listAdd: ServiceUnit[] = [];
  listEdit: ServiceUnit[] = [];
  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  isLoading = false;
  sortField = 'DateCreate';
  sortDirection = 'desc';
  filterParams: any = {};

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  constructor(
    private toastrService: NbToastrService,
    private sanitizer: DomSanitizer,
    private apiService: PhotelApiService
  ) {}

  ngOnInit(): void {
    this.loadUnits();
    this.source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        this.filterParams = {};
        change.filter.filters.forEach(f => this.filterParams[f.field] = f.search);
        this.currentPage = 1;
        this.loadUnits();
      }
      if (change.action === 'sort') {
        const sort = change.sort?.[0];
        if (sort) {
          this.sortField = this.mapFieldForSort(sort.field);
          this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
          this.loadUnits();
        }
      }
    });
  }

mapFieldForSort(field: string): string {
  switch (field) {
    case 'id':
      return 'ServiceUnitCode';    // Mã đơn vị
    case 'name':
      return 'ServiceUnitName';    // Tên đơn vị
    case 'note':
      return 'Note';               // Ghi chú
    case 'isActive':
      return 'Active';             // Trạng thái
    case 'dateCreate':
      return 'DateCreate';         // Ngày tạo
    case 'dateModify':
      return 'DateModify';         // Ngày cập nhật
    default:
      return 'DateCreate';         // Mặc định sort theo DateCreate
  }
}


  loadUnits() {
    this.isLoading = true;
    const params = { 
      page: this.currentPage, 
      pageSize: this.pageSize, 
      SortBy: this.sortField, 
      SortDesc: this.sortDirection === 'desc', 
      ...this.filterParams 
    };
    this.apiService.searchServiceUnits(params).subscribe({
      next: res => {
        const units = res?.data?.map((item: any) => ({
          id: item.serviceUnitCode,
          name: item.serviceUnitName,
          note: item.note,
          isActive: item.active,
          createUserCode: item.createUserCode,
          dateCreate: item.dateCreate,
        })) || [];
        this.totalItems = res?.totalItems || units.length;
        this.source.load(units);
        this.isLoading = false;
      },
      error: err => {
        this.toastrService.danger('Lỗi tải dữ liệu', 'Thất bại');
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  onSelect(event: any) {
    this.selectedUnit = event?.data || null;
  }

  async saveUnit() {
    if (this.listAdd.length === 0 && this.listEdit.length === 0) {
      this.toastrService.warning('Không có dữ liệu cần lưu!', 'Thông báo');
      return;
    }
const idsToSave = [...this.listAdd.map(u => u.serviceUnitCode), ...this.listEdit.map(u => u.serviceUnitCode)];
const confirm = await Swal.fire({
  title: 'Xác nhận lưu',
  html: `Bạn có chắc chắn lưu ${this.listAdd.length + this.listEdit.length} bản ghi sau?<br><b>${idsToSave.join(', ')}</b>`,
  icon: 'warning',
  showCancelButton: true,
  confirmButtonText: 'Đồng ý',
  cancelButtonText: 'Hủy'
});

if (!confirm.isConfirmed) return this.toastrService.info('Đã hủy', 'Thông báo');

    this.isLoading = true;
    const now = new Date().toISOString();

    const createCalls = this.listAdd.map(unit => 
  this.apiService.createServiceUnit({
    serviceUnitCode: unit.serviceUnitCode,
    serviceUnitName: unit.serviceUnitName,
    active: unit.active,
    createUserCode: unit.createUserCode || 'admin',
    modifyUserCode: unit.modifyUserCode || 'admin',
    dateCreate: unit.dateCreate || now,
    dateModify: unit.dateModify || now,
    note: unit.note || '',
  }).toPromise()
);

const updateCalls = this.listEdit.map(unit =>
  this.apiService.updateServiceUnit(unit.serviceUnitCode, {
    serviceUnitCode: unit.serviceUnitCode,
    serviceUnitName: unit.serviceUnitName,
    active: unit.active,
    createUserCode: unit.createUserCode || 'admin',   // 👈 THÊM TRƯỜNG NÀY
    modifyUserCode: unit.modifyUserCode || 'admin',
    dateCreate: unit.dateCreate || now,              // 👈 THÊM TRƯỜNG NÀY
    dateModify: unit.dateModify || now,
    note: unit.note || '',
  }).toPromise()
);


    Promise.all([...createCalls, ...updateCalls])
      .then(() => {
        this.toastrService.success('Đã lưu thành công!', 'Thành công');
        this.listAdd = [];
        this.listEdit = [];
        this.loadUnits();
      })
      .catch(err => {
        this.toastrService.danger('Lỗi lưu dữ liệu!', 'Thất bại');
        console.error(err);
      })
      .finally(() => this.isLoading = false);
  }

onCreateConfirm(event: any) {
  if (!event.newData.name) {
    this.toastrService.warning('Vui lòng nhập Tên đơn vị!', 'Thông báo');
    event.confirm.reject();
    return;
  }

  const now = new Date();
  const generatedCode = `SU${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
  const newItem: ServiceUnit = {
    serviceUnitCode: generatedCode,
    serviceUnitName: event.newData.name,
    note: event.newData.note,
    active: true,
    createUserCode: 'admin',
    modifyUserCode: 'admin',
    dateCreate: now.toISOString(),
    dateModify: now.toISOString()
  };

  this.listAdd.push(newItem);
  event.confirm.resolve({
    id: newItem.serviceUnitCode,
    name: newItem.serviceUnitName,
    note: newItem.note,
    isActive: newItem.active,
    createUserCode: newItem.createUserCode,
    dateCreate: newItem.dateCreate,
  });
}


onEditConfirm(event: any) {
  const updated: ServiceUnit = {
    serviceUnitCode: event.data.id,
    serviceUnitName: event.newData.name || event.data.name,
    note: event.newData.note || event.data.note,
    // 🔥 Sử dụng true/false chuẩn thay vì check kiểu string
    active: event.newData.isActive !== undefined 
      ? (event.newData.isActive === true || event.newData.isActive === 'true')
      : event.data.isActive,
    createUserCode: event.data.createUserCode,
    modifyUserCode: 'admin',
    dateCreate: event.data.dateCreate,
    dateModify: new Date().toISOString(),
  };

  const indexInAdd = this.listAdd.findIndex(x => x.serviceUnitCode === updated.serviceUnitCode);
  if (indexInAdd !== -1) {
    this.listAdd[indexInAdd] = updated;
  } else {
    const indexInEdit = this.listEdit.findIndex(x => x.serviceUnitCode === updated.serviceUnitCode);
    if (indexInEdit !== -1) {
      this.listEdit[indexInEdit] = updated;
    } else {
      this.listEdit.push(updated);
    }
  }

  // ✅ Cập nhật đầy đủ các field để hiển thị lại
  event.confirm.resolve({
    id: updated.serviceUnitCode,
    name: updated.serviceUnitName,
    note: updated.note,
    isActive: updated.active, // Giá trị boolean chuẩn
    createUserCode: updated.createUserCode,
    dateCreate: updated.dateCreate,
  });
}




  onChangePerPage(value: number) {
    this.pageSize = value;
    this.currentPage = 1;
    this.loadUnits();
  }

  onChangePage(page: number) {
    this.currentPage = page;
    this.loadUnits();
  }

  prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadUnits(); } }
  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadUnits(); } }

  settings = {
    actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
    add: { addButtonContent: '<i class="nb-plus"></i>', createButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmCreate: true },
    edit: { editButtonContent: '<i class="nb-edit"></i>', saveButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmSave: true },
    pager: { display: false },
    columns: {
      id: { title: 'Mã đơn vị', type: 'string', editable: false, addable: false },
      name: { title: 'Tên đơn vị *', type: 'string', filter: true },
      note: { title: 'Ghi chú', type: 'string', filter: true },
      isActive: {
        addable: false,
        title: 'Trạng thái',
        type: 'html',
        filter: { type: 'list', config: { selectText: 'Tất cả', list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngừng hoạt động' }] } },
        editor: { type: 'list', config: { list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngừng hoạt động' }] } },
        valuePrepareFunction: (value: boolean) => {
          const label = value ? 'Hoạt động' : 'Ngừng hoạt động';
          const color = value ? '#4caf50' : '#f44336';
          return this.sanitizer.bypassSecurityTrustHtml(`<div style="background:${color};color:white;padding:6px 12px;border-radius:6px;text-align:center;">${label}</div>`);
        },
        sanitize: false,
      },
    },
  };
}
