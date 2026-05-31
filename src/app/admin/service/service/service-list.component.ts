import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';
import { PhotelApiService, ServiceUnit } from '../../../services/photels-api.service';
import Swal from 'sweetalert2';
import { ImageViewerDialogComponent } from '../../common/Image-Viewer-Dialog/image-viewer-dialog.component';
import { MoneyFilterComponent } from '../../../branch_management/common/MoneyFilter/money-filter.component';

@Component({
  selector: 'ngx-service-list',
  templateUrl: './service-list.component.html',
  styleUrls: ['./service-list.component.scss']
})
export class ServiceListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedService: any = null;
  serviceUnits: ServiceUnit[] = [];
  serviceGroups = ['Spa', 'Giặt ủi', 'Ăn uống', 'Giải trí', 'Khác'];
  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  isLoading = false;
  sortField = 'DateCreate';
  sortDirection = 'desc';
  filterParams: any = {};
  listAdd: any[] = [];
  listEdit: any[] = [];

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  constructor(
    private toastrService: NbToastrService,
    private sanitizer: DomSanitizer,
    private api: PhotelApiService,
      private dialogService: NbDialogService // 🔥 Thêm dòng này
  ) {}

  ngOnInit(): void {
    this.loadServiceUnits();
    this.loadServices();
this.source.onChanged().subscribe(change => {
  if (change.action === 'filter') {
    this.filterParams = {};  // Reset filter chuẩn
    change.filter.filters.forEach(filter => {
      if (filter.field === 'costPrice') {
        const [min, max] = (filter.search || '').split('|').map(Number);
        if (!isNaN(min)) this.filterParams.MinCostPrice = min;
        if (!isNaN(max)) this.filterParams.MaxCostPrice = max;
      } else if (filter.field === 'salePrice') {
        const [min, max] = (filter.search || '').split('|').map(Number);
        if (!isNaN(min)) this.filterParams.MinSalePrice = min;
        if (!isNaN(max)) this.filterParams.MaxSalePrice = max;
      } else if (filter.field === 'code') {
        this.filterParams.ServiceCode = filter.search;
      } else if (filter.field === 'name') {
        this.filterParams.ServiceName = filter.search;
      } else if (filter.field === 'group') {
        this.filterParams.ServiceGroupCode = filter.search;
      } else if (filter.field === 'unit') {
        this.filterParams.Unit = filter.search;
      } else if (filter.field === 'approvalStatus') {
        this.filterParams.Inspected = filter.search;
      } else if (filter.field === 'isActive') {
        if (filter.search === 'true' || filter.search === true) this.filterParams.Active = true;
        else if (filter.search === 'false' || filter.search === false) this.filterParams.Active = false;
        else delete this.filterParams.Active;
      }
      else if (filter.field === 'duration') {
        const [min, max] = filter.search.split('|').map(Number);
        if (!isNaN(min)) this.filterParams.MinDurationMinute = min;
        if (!isNaN(max)) this.filterParams.MaxDurationMinute = max;
      }
    });
    this.currentPage = 1;
    this.loadServices();
  }

  if (change.action === 'sort') {
    const sort = change.sort?.[0];
    if (sort) {
      this.sortField = this.mapFieldForSort(sort.field);
      this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
      this.loadServices();
    }
  }
});

  }

  loadServiceUnits() {
    this.api.searchServiceUnits({ page: 1, pageSize: 10000 }).subscribe({
      next: res => {
        this.serviceUnits = res.data || [];
        this.updateTableSettings();
      },
      error: err => {
        this.toastrService.danger('Không thể tải đơn vị tính', 'Lỗi');
        console.error(err);
      }
    });
  }

  updateTableSettings() {
    const unitOptions = this.serviceUnits.filter(u => u.active).map(u => ({ value: u.serviceUnitName, title: u.serviceUnitName }));
    this.settings.columns.unit.editor.config.list = unitOptions;
    this.settings.columns.unit.filter.config.list = unitOptions;
    this.settings = { ...this.settings };
  }

  mapFieldForSort(field: string): string {
    switch (field) {
      case 'code': return 'ServiceCode';
      case 'name': return 'ServiceName';
      case 'group': return 'ServiceGroupCode';
      case 'duration': return 'DurationMinute';
      case 'costPrice': return 'CostPrice';
      case 'salePrice': return 'SalePrice';
      case 'unit': return 'Unit';
      case 'isActive': return 'Active';
      default: return 'DateCreate';
    }
  }

 loadServices() {
  this.isLoading = true;
  const params: any = {
    page: this.currentPage,
    pageSize: this.pageSize,
    SortBy: this.sortField,
    SortDesc: this.sortDirection === 'desc',
  };

  // Thêm filter chuẩn
if (this.filterParams.ServiceCode) params.ServiceCode = this.filterParams.ServiceCode;
if (this.filterParams.ServiceName) params.ServiceName = this.filterParams.ServiceName;
if (this.filterParams.ServiceGroupCode) params.ServiceGroupCode = this.filterParams.ServiceGroupCode;
if (this.filterParams.Unit) params.Unit = this.filterParams.Unit;
if (this.filterParams.Inspected) params.Inspected = this.filterParams.Inspected;
if (this.filterParams.Active !== undefined) params.Active = this.filterParams.Active;

  if (this.filterParams.MinCostPrice !== undefined) params.MinCostPrice = this.filterParams.MinCostPrice;
  if (this.filterParams.MaxCostPrice !== undefined) params.MaxCostPrice = this.filterParams.MaxCostPrice;
  if (this.filterParams.MinSalePrice !== undefined) params.MinSalePrice = this.filterParams.MinSalePrice;
  if (this.filterParams.MaxSalePrice !== undefined) params.MaxSalePrice = this.filterParams.MaxSalePrice;
  if (this.filterParams.MinDurationMinute !== undefined)
  params.MinDurationMinute = this.filterParams.MinDurationMinute;
if (this.filterParams.MaxDurationMinute !== undefined)
  params.MaxDurationMinute = this.filterParams.MaxDurationMinute;


  this.api.searchService(params).subscribe({
    next: res => {
      const services = res?.data?.map((s: any) => ({
        code: s.serviceCode, name: s.serviceName, group: s.serviceGroupCode,
        duration: s.durationMinute, costPrice: s.costPrice, salePrice: s.salePrice,
        unit: s.unit, isActive: s.active, approvalStatus: s.inspected, image: []
      })) || [];
      this.totalItems = res?.totalItems || services.length;
      this.source.load(services).then(() => {
        if (services.length > 0) {
          const firstRow = services[0];
          this.selectedService = firstRow;
          this.onSelect({ data: firstRow });  // Auto chọn dòng đầu tiên
        }
      });
      this.source.load(services).then(() => {
  if (services.length > 0) {
    this.selectedService = services[0];
    this.onSelect({ data: services[0] });
  }
});

      this.loadImagesForAll(services);
      this.isLoading = false;
    },
    error: err => {
      this.toastrService.danger('Lỗi tải dữ liệu!', 'Lỗi'); console.error(err); this.isLoading = false;
    }
  });
}


  loadImagesForAll(services: any[]) {
    const tasks = services.map(async s => {
      try {
        const res = await this.api.searchImage({ ownerCode: s.code }).toPromise();
        s.image = res.data?.map((i: any) => i.imageUrl) || [];
      } catch { s.image = []; }
    });
    Promise.all(tasks).then(() => this.source.load(services));
  }

  onSelect(event: any) { this.selectedService = event?.data || null; }

onCreateConfirm(event: any) {
  if (!event.newData.name) {
    this.toastrService.warning('Vui lòng nhập tên dịch vụ!', 'Cảnh báo');
    event.confirm.reject();
    return;
  }

  const now = new Date();
  event.newData.code = `SV${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}${now.getHours().toString().padStart(2,'0')}${now.getMinutes().toString().padStart(2,'0')}${now.getSeconds().toString().padStart(2,'0')}`;
  event.newData.isActive = true;
  event.newData.image = [];

  this.listAdd.push(event.newData);
  event.confirm.resolve(event.newData);  // 👍 CHỈ GIỮ resolve thôi
  // ❌ KHÔNG prepend
}


onEditConfirm(event: any) {
  const updated = { ...event.data, ...event.newData };

  // Ép kiểu boolean cho isActive
  if (typeof updated.isActive === 'string') {
    updated.isActive = updated.isActive === 'true';
  }

  event.confirm.resolve(updated);

  // 🚀 Bắt buộc update source để bảng render lại dòng mới
  this.source.update(event.data, updated);

  // Xử lý listEdit
  const idx = this.listEdit.findIndex(x => x.code === updated.code);
  if (idx >= 0) this.listEdit[idx] = updated;
  else this.listEdit.push(updated);
}

  async saveServices() {
  if (this.listAdd.length === 0 && this.listEdit.length === 0) {
    this.toastrService.warning('Không có dữ liệu cần lưu!', 'Thông báo');
    return;
  }

  const idsToSave = [
    ...this.listAdd.map(s => s.code),
    ...this.listEdit.map(s => s.code)
  ];

  const confirm = await Swal.fire({
    title: 'Xác nhận lưu',
    html: `Bạn có chắc chắn lưu ${this.listAdd.length + this.listEdit.length} bản ghi sau?<br><b>${idsToSave.join(', ')}</b>`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy'
  });

  if (!confirm.isConfirmed) {
    this.toastrService.info('Đã hủy', 'Thông báo');
    return;
  }

  this.isLoading = true;
  const now = new Date().toISOString();

  // Tạo mảng gọi API tạo mới
  const createCalls = this.listAdd.map(service =>
    this.api.createService({
      serviceCode: service.code,
      serviceName: service.name,
      durationMinute: service.duration,
      costPrice: service.costPrice,
      salePrice: service.salePrice,
      unit: service.unit,
      active: service.isActive,
      inspected: service.approvalStatus || 'A',
      createUserCode: service.createUserCode || 'admin',
      modifyUserCode: service.modifyUserCode || 'admin',
      dateCreate: service.dateCreate || now,
      dateModify: service.dateModify || now,
      note: service.note || '',
      reason: service.reason || '',
      changeDetail: service.changeDetail || ''
    }).toPromise()
  );

  // Tạo mảng gọi API cập nhật
  const updateCalls = this.listEdit.map(service =>
    this.api.updateService(service.code, {
      serviceCode: service.code,
      serviceName: service.name,
      durationMinute: service.duration,
      costPrice: service.costPrice,
      salePrice: service.salePrice,
      unit: service.unit,
      active: service.isActive,
      inspected: service.approvalStatus || 'A',
      createUserCode: service.createUserCode || 'admin',
      modifyUserCode: service.modifyUserCode || 'admin',
      dateCreate: service.dateCreate || now,
      dateModify: service.dateModify || now,
      note: service.note || '',
      reason: service.reason || '',
      changeDetail: service.changeDetail || ''
    }).toPromise()
  );

  Promise.all([...createCalls, ...updateCalls])
    .then(() => {
      this.toastrService.success('Đã lưu thành công!', 'Thành công');
      this.listAdd = [];
      this.listEdit = [];
      this.loadServices();  // Load lại danh sách sau khi lưu
    })
    .catch(err => {
      this.toastrService.danger('Lỗi lưu dữ liệu!', 'Thất bại');
      console.error(err);
    })
    .finally(() => this.isLoading = false);
}


  triggerUpload() {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = (e: any) => this.uploadImage(e.target.files[0]);
    input.click();
  }

  uploadImage(file: File) {
    if (!file || !this.selectedService) return;
    this.api.uploadImage(file, this.selectedService.code).subscribe({
      next: () => { this.toastrService.success('Tải ảnh thành công!', 'Thành công'); this.loadServices(); },
      error: err => { this.toastrService.danger('Tải ảnh thất bại!', 'Lỗi'); console.error(err); }
    });
  }
viewAllImages() {
  if (!this.selectedService || !this.selectedService.image?.length) {
    this.toastrService.warning('Không có ảnh để xem!', 'Thông báo');
    return;
  }

  this.dialogService.open(ImageViewerDialogComponent, {
    context: {
      images: this.selectedService.image, // Không dùng map
      deleteEnabled: true,  // Đã bật nút xóa
      onDeleteImage: async (index: number) => {
        const imageUrl = this.selectedService.image[index].imageUrl || this.selectedService.image[index];
        if (!imageUrl) {
          this.toastrService.warning('Không tìm thấy URL ảnh để xóa!', 'Thông báo');
          return;
        }

        try {
          await this.api.deleteImageByUrl(imageUrl).toPromise();
          this.toastrService.success('Đã xóa ảnh thành công!', 'Thành công');
          this.loadServices(); // Tải lại dữ liệu sau khi xóa
        } catch (err) {
           this.toastrService.success('Đã xóa ảnh thành công!', 'Thành công');
          this.loadServices(); // Tải lại dữ liệu sau khi xóa
        }
      }
    }
  });
}



  onChangePerPage(val: number) { this.pageSize = val; this.currentPage = 1; this.loadServices(); }
  onChangePage(val: number) { this.currentPage = val; this.loadServices(); }
  prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadServices(); } }
  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadServices(); } }

  settings = {
    actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
    add: { confirmCreate: true, addButtonContent: '<i class="nb-plus"></i>', createButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>' },
    edit: { confirmSave: true, editButtonContent: '<i class="nb-edit"></i>', saveButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>' },
    pager: { display: false },
    columns: {
      code: { title: 'Mã dịch vụ', type: 'string', editable: false,addable: false, },
      name: { title: 'Tên dịch vụ', type: 'string', filter: true },

   duration: {
  title: 'Thời lượng (phút)',
  type: 'number',
  filter: {
    type: 'custom', // Bạn có thể tạo DurationFilterComponent giống MoneyFilterComponent (nếu muốn)
    component: MoneyFilterComponent,  // Hoặc tạm dùng MoneyFilterComponent
    config: { max: 1000 ,normal: true},  // Số phút tối đa
  },
  filterFunction: (cell, search) => {
    if (!search) return true;
    const [min, max] = search.split('|').map(Number);
    if (!isNaN(min)) this.filterParams.MinDurationMinute = min;
    else delete this.filterParams.MinDurationMinute;
    if (!isNaN(max)) this.filterParams.MaxDurationMinute = max;
    else delete this.filterParams.MaxDurationMinute;
    this.currentPage = 1;
    return true;  // Cho phép filter
  }
}
,
costPrice: {
  title: 'Giá vốn',
  type: 'number',
  filter: {
    type: 'custom',
    component: MoneyFilterComponent,
    config: { max: 3000000 },
  },
  filterFunction: (cell, search) => {
    if (!search) return true;
    const [min, max] = search.split('|').map(Number);
    if (!isNaN(min)) this.filterParams.MinCostPrice = min;
    else delete this.filterParams.MinCostPrice;
    if (!isNaN(max)) this.filterParams.MaxCostPrice = max;
    else delete this.filterParams.MaxCostPrice;
    this.currentPage = 1;
    return true;  // Cho phép lọc
  },
  valuePrepareFunction: (value: number) => `${value?.toLocaleString('vi-VN')} đ`,
},

salePrice: {
  title: 'Giá bán',
  type: 'number',
  filter: {
    type: 'custom',
    component: MoneyFilterComponent,
    config: { max: 3000000 },
  },
  filterFunction: (cell, search) => {
    if (!search) return true;
    const [min, max] = search.split('|').map(Number);
    if (!isNaN(min)) this.filterParams.MinSalePrice = min;
    else delete this.filterParams.MinSalePrice;
    if (!isNaN(max)) this.filterParams.MaxSalePrice = max;
    else delete this.filterParams.MaxSalePrice;
    this.currentPage = 1;
    return true;
  },
  valuePrepareFunction: (value: number) => `${value?.toLocaleString('vi-VN')} đ`,
},



      unit: { title: 'Đơn vị tính', type: 'string', filter: { type: 'list', config: { list: [] } }, editor: { type: 'list', config: { list: [] } } },
      image: { title: 'Ảnh', type: 'html', valuePrepareFunction: (imgs: any[]) => imgs.map(url => `<img src="${url}" width="60" />`).join(''), filter: false ,addable: false, editable: false},
    isActive: {
  title: 'Trạng thái', type: 'html',addable: false,
  filter: { type: 'list', config: { list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngưng hoạt động' }] } },
  editor: { type: 'list', config: { list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngưng hoạt động' }] } },
  valuePrepareFunction: (v: boolean) => {
    const label = v ? 'Hoạt động' : 'Ngưng hoạt động'; const color = v ? '#4caf50' : '#f44336';
    return this.sanitizer.bypassSecurityTrustHtml(`<div style="background:${color};color:white;padding:6px;border-radius:4px;text-align:center;">${label}</div>`);
  }
}

    }
  };
}
