import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

import { DomSanitizer } from '@angular/platform-browser';

import Swal from 'sweetalert2';
import { ImageViewerDialogComponent } from '../../common/Image-Viewer-Dialog/image-viewer-dialog.component';
import { MoneyFilterComponent } from '../../../branch_management/common/MoneyFilter/money-filter.component';
import { GoodsUnit, PhotelApiService } from '../../../services/photels-api.service';
import { NbDialogService, NbToastrService } from '@nebular/theme';


@Component({
  selector: 'ngx-goods-list',
  templateUrl: './goods-list.component.html',
  styleUrls: ['./goods-list.component.scss']
})
export class GoodsListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedGoods: any = null;
  goodsUnits: GoodsUnit[] = [];

  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  isLoading = false;
  sortField = 'DateCreate';
  sortDirection = 'desc';
  filterParams: any = {};
  listAddGoods: any[] = [];
  listEditGoods: any[] = [];

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  constructor(
    private toastrGoods: NbToastrService,
    private sanitizer: DomSanitizer,
    private api: PhotelApiService,
      private dialogGoods: NbDialogService // 🔥 Thêm dòng này
  ) {}

  ngOnInit(): void {
    this.loadGoodsUnits();
    this.loadGoods();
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
     // sửa:
else if (filter.field === 'code') {
  this.filterParams.GoodsCode = filter.search;
}
      } else if (filter.field === 'name') {
        this.filterParams.GoodsName = filter.search;
    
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
    this.loadGoods();
  }

  if (change.action === 'sort') {
    const sort = change.sort?.[0];
    if (sort) {
      this.sortField = this.mapFieldForSort(sort.field);
      this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
      this.loadGoods();
    }
  }
});

  }

  loadGoodsUnits() {
    this.api.searchGoodsUnit({ page: 1, pageSize: 10000 }).subscribe({
      next: res => {
        this.goodsUnits = res.data || [];
        this.updateTableSettings();
      },
      error: err => {
        this.toastrGoods.danger('Không thể tải đơn vị tính', 'Lỗi');
        console.error(err);
      }
    });
  }

  updateTableSettings() {
    const unitOptions = this.goodsUnits.filter(u => u.active).map(u => ({ value: u.goodsUnitName, title: u.goodsUnitName }));
    this.settings.columns.unit.editor.config.list = unitOptions;
    this.settings.columns.unit.filter.config.list = unitOptions;
    this.settings = { ...this.settings };
  }

  mapFieldForSort(field: string): string {
    switch (field) {
      case 'code':      return 'GoodsCode';  
      case 'name': return 'GoodsName';
  
      case 'duration': return 'DurationMinute';
      case 'costPrice': return 'CostPrice';
      case 'salePrice': return 'SalePrice';
      case 'unit': return 'Unit';
      case 'isActive': return 'Active';
      default: return 'DateCreate';
    }
  }

 loadGoods() {
  this.isLoading = true;
  const params: any = {
    page: this.currentPage,
    pageSize: this.pageSize,
    SortBy: this.sortField,
    SortDesc: this.sortDirection === 'desc',
  };

  // Thêm filter chuẩn
if (this.filterParams.GoodsCode)   params.GoodsCode = this.filterParams.GoodsCode;
if (this.filterParams.GoodsName) params.GoodsName = this.filterParams.GoodsName;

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


  this.api.searchGoods(params).subscribe({
    next: res => {
      const goodss = res?.data?.map((s: any) => ({
        code: s.goodsCode, name: s.goodsName,
        duration: s.durationMinute, costPrice: s.costPrice, salePrice: s.salePrice,
        unit: s.unit, isActive: s.active, approvalStatus: s.inspected, image: []
      })) || [];
      this.totalItems = res?.totalItems || goodss.length;
      this.source.load(goodss).then(() => {
        if (goodss.length > 0) {
          const firstRow = goodss[0];
          this.selectedGoods = firstRow;
          this.onSelect({ data: firstRow });  // Auto chọn dòng đầu tiên
        }
      });
      this.source.load(goodss).then(() => {
  if (goodss.length > 0) {
    this.selectedGoods = goodss[0];
    this.onSelect({ data: goodss[0] });
  }
});

      this.loadImagesForAll(goodss);
      this.isLoading = false;
    },
    error: err => {
      this.toastrGoods.danger('Lỗi tải dữ liệu!', 'Lỗi'); console.error(err); this.isLoading = false;
    }
  });
}


  loadImagesForAll(goodss: any[]) {
    const tasks = goodss.map(async s => {
      try {
        const res = await this.api.searchImage({ ownerCode: s.code }).toPromise();
        s.image = res.data?.map((i: any) => i.imageUrl) || [];
      } catch { s.image = []; }
    });
    Promise.all(tasks).then(() => this.source.load(goodss));
  }

  onSelect(event: any) { this.selectedGoods = event?.data || null; }

onCreateConfirmGoods(event: any) {
  if (!event.newData.name) {
    this.toastrGoods.warning('Vui lòng nhập tên hàng hóa!', 'Cảnh báo');
    event.confirm.reject();
    return;
  }

  const now = new Date();
  event.newData.code = `GS${now.getFullYear()}${(now.getMonth()+1).toString().padStart(2,'0')}${now.getDate().toString().padStart(2,'0')}${now.getHours().toString().padStart(2,'0')}${now.getMinutes().toString().padStart(2,'0')}${now.getSeconds().toString().padStart(2,'0')}`;
  event.newData.isActive = true;
  event.newData.image = [];

  this.listAddGoods.push(event.newData);
  event.confirm.resolve(event.newData);  // 👍 CHỈ GIỮ resolve thôi
  // ❌ KHÔNG prepend
}


onEditConfirmGoods(event: any) {
  const updated = { ...event.data, ...event.newData };

  // Ép kiểu boolean cho isActive
  if (typeof updated.isActive === 'string') {
    updated.isActive = updated.isActive === 'true';
  }

  event.confirm.resolve(updated);

  // 🚀 Bắt buộc update source để bảng render lại dòng mới
  this.source.update(event.data, updated);

  // Xử lý listEditGoods
  const idx = this.listEditGoods.findIndex(x => x.code === updated.code);
  if (idx >= 0) this.listEditGoods[idx] = updated;
  else this.listEditGoods.push(updated);
}

  async saveGoods() {
  if (this.listAddGoods.length === 0 && this.listEditGoods.length === 0) {
    this.toastrGoods.warning('Không có dữ liệu cần lưu!', 'Thông báo');
    return;
  }

  const idsToSave = [
    ...this.listAddGoods.map(s => s.code),
    ...this.listEditGoods.map(s => s.code)
  ];

  const confirm = await Swal.fire({
    title: 'Xác nhận lưu',
    html: `Bạn có chắc chắn lưu ${this.listAddGoods.length + this.listEditGoods.length} bản ghi sau?<br><b>${idsToSave.join(', ')}</b>`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy'
  });

  if (!confirm.isConfirmed) {
    this.toastrGoods.info('Đã hủy', 'Thông báo');
    return;
  }

  this.isLoading = true;
  const now = new Date().toISOString();

  // Tạo mảng gọi API tạo mới
  const createCalls = this.listAddGoods.map(goods =>
    this.api.createGoods({
      GoodsCode: goods.code,
      GoodsName: goods.name,
      durationMinute: goods.duration,
      costPrice: goods.costPrice,
      salePrice: goods.salePrice,
      unit: goods.unit,
      active: goods.isActive,
      inspected: goods.approvalStatus || 'A',
      createUserCode: goods.createUserCode || 'admin',
      modifyUserCode: goods.modifyUserCode || 'admin',
      dateCreate: goods.dateCreate || now,
      dateModify: goods.dateModify || now,
      note: goods.note || '',
      reason: goods.reason || '',
      changeDetail: goods.changeDetail || ''
    }).toPromise()
  );

  // Tạo mảng gọi API cập nhật
  const updateCalls = this.listEditGoods.map(goods =>
    this.api.updateGoods(goods.code, {
      GoodsCode: goods.code,
      GoodsName: goods.name,
      durationMinute: goods.duration,
      costPrice: goods.costPrice,
      salePrice: goods.salePrice,
      unit: goods.unit,
      active: goods.isActive,
      inspected: goods.approvalStatus || 'A',
      createUserCode: goods.createUserCode || 'admin',
      modifyUserCode: goods.modifyUserCode || 'admin',
      dateCreate: goods.dateCreate || now,
      dateModify: goods.dateModify || now,
      note: goods.note || '',
      reason: goods.reason || '',
      changeDetail: goods.changeDetail || ''
    }).toPromise()
  );

  Promise.all([...createCalls, ...updateCalls])
    .then(() => {
      this.toastrGoods.success('Đã lưu thành công!', 'Thành công');
      this.listAddGoods = [];
      this.listEditGoods = [];
      this.loadGoods();  // Load lại danh sách sau khi lưu
    })
    .catch(err => {
      this.toastrGoods.danger('Lỗi lưu dữ liệu!', 'Thất bại');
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
    if (!file || !this.selectedGoods) return;
    this.api.uploadImage(file, this.selectedGoods.code).subscribe({
      next: () => { this.toastrGoods.success('Tải ảnh thành công!', 'Thành công'); this.loadGoods(); },
      error: err => { this.toastrGoods.danger('Tải ảnh thất bại!', 'Lỗi'); console.error(err); }
    });
  }
viewAllImages() {
  if (!this.selectedGoods || !this.selectedGoods.image?.length) {
    this.toastrGoods.warning('Không có ảnh để xem!', 'Thông báo');
    return;
  }

  this.dialogGoods.open(ImageViewerDialogComponent, {
    context: {
      images: this.selectedGoods.image, // Không dùng map
      deleteEnabled: true,  // Đã bật nút xóa
      onDeleteImage: async (index: number) => {
        const imageUrl = this.selectedGoods.image[index].imageUrl || this.selectedGoods.image[index];
        if (!imageUrl) {
          this.toastrGoods.warning('Không tìm thấy URL ảnh để xóa!', 'Thông báo');
          return;
        }

        try {
          await this.api.deleteImageByUrl(imageUrl).toPromise();
          this.toastrGoods.success('Đã xóa ảnh thành công!', 'Thành công');
          this.loadGoods(); // Tải lại dữ liệu sau khi xóa
        } catch (err) {
           this.toastrGoods.success('Đã xóa ảnh thành công!', 'Thành công');
          this.loadGoods(); // Tải lại dữ liệu sau khi xóa
        }
      }
    }
  });
}



  onChangePerPage(val: number) { this.pageSize = val; this.currentPage = 1; this.loadGoods(); }
  onChangePage(val: number) { this.currentPage = val; this.loadGoods(); }
  prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadGoods(); } }
  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadGoods(); } }

  settings = {
    actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
    add: { confirmCreate: true, addButtonContent: '<i class="nb-plus"></i>', createButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>' },
    edit: { confirmSave: true, editButtonContent: '<i class="nb-edit"></i>', saveButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>' },
    pager: { display: false },
    columns: {
      code: { title: 'Mã hàng hóa', type: 'string', editable: false,addable: false, },
      name: { title: 'Tên hàng hóa', type: 'string', filter: true },

  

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
