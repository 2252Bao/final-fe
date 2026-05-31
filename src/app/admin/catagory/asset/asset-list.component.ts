import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';
import { PhotelApiService } from '../../../services/photels-api.service';
import { MoneyFilterComponent } from '../../../branch_management/common/MoneyFilter/money-filter.component';
import Swal from 'sweetalert2';
import { ImageViewerDialogComponent } from '../../common/Image-Viewer-Dialog/image-viewer-dialog.component';

@Component({
  selector: 'ngx-asset-list',
  templateUrl: './asset-list.component.html',
})
export class AssetListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedAsset: any = null;
  listAdd: any[] = [];
  listEdit: any[] = [];
  isLoading = false;
priceMin: number = 0;    // Giá tối thiểu
priceMax: number = 30000000;  // Giá tối đa, tùy chỉnh
  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
sortField: string = 'DateCreate';
sortDirection: string = 'desc';
  filterParams: any = {}; // Lưu filter hiện tại

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  constructor(
    private toastrService: NbToastrService,
    private sanitizer: DomSanitizer,
    private apiService: PhotelApiService,
      private dialogService: NbDialogService // 🔥 Thêm dòng này
  ) {}
mapFieldForSort(field: string): string {
  switch (field) {
    case 'id': return 'AssetTypeCode';
    case 'name': return 'AssetTypeName';
    case 'isActive': return 'Active';
    case 'note': return 'Note';
    case 'originalPrice': return 'OriginAssetTypePrice';
    default: return 'DateCreate';  // ⚠️ Không có 'isActive'
  }
}

  ngOnInit(): void {
    this.loadAssets();

    // Bắt sự kiện thay đổi trong ng2-smart-table (filter, sort, paging)
   this.source.onChanged().subscribe(change => {
  if (change.action === 'filter') {
    this.filterParams = {};

    change.filter.filters.forEach(filter => {
      if (filter.field === 'originalPrice') {
        const [min, max] = (filter.search || '').split('|').map(Number);
        if (!isNaN(min)) this.filterParams.originalPriceMin = min;
        if (!isNaN(max)) this.filterParams.originalPriceMax = max;
      } else {
        this.filterParams[filter.field] = filter.search;
      }
    });

    this.currentPage = 1;
    this.loadAssets();  // Gọi API 1 lần duy nhất sau filter thay đổi
  }

  if (change.action === 'sort') {
    const sort = change.sort?.[0];
    if (sort) {
      this.sortField = this.mapFieldForSort(sort.field);
      this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
      this.loadAssets();
    }
  }
});



    
  }


  loadImagesForAll(assets: any[]) {
  const tasks = assets.map(async asset => {
    try {
      const res = await this.apiService.searchImage({ ownerCode: asset.id }).toPromise();
      asset.image = res.data?.map((i: any) => i.imageUrl) || [];
    } catch {
      asset.image = [];
    }
  });
  Promise.all(tasks).then(() => this.source.load(assets));
}

  loadAssets() {
    this.isLoading = true;
    const params: any = { page: this.currentPage, pageSize: this.pageSize };

    // Thêm filter tên tài sản vào params
    if (this.filterParams.name) params.AssetTypeName = this.filterParams.name;



    // Trong loadAssets()
if (this.filterParams.originalPriceMin !== undefined) params.OriginAssetTypePriceMin = this.filterParams.originalPriceMin;
if (this.filterParams.originalPriceMax !== undefined) params.OriginAssetTypePriceMax = this.filterParams.originalPriceMax;

// Thêm filter note
if (this.filterParams.note) params.Note = this.filterParams.note;
   if (this.filterParams.isActive !== undefined && this.filterParams.isActive !== '') {
      params.Active = this.filterParams.isActive;
    }

params.SortBy = this.sortField;
params.SortDesc = this.sortDirection === 'desc';

    this.apiService.searchAssetType(params).subscribe({
  next: (res: any) => {
    const assets = res?.data?.map((item: any) => ({
      id: item.assetTypeCode,
      name: item.assetTypeName,
      note: item.note,
      originalPrice: item.originAssetTypePrice,
      isActive: item.active,
      inspected: item.inspected,
      createUserCode: item.createUserCode,
      dateCreate: item.dateCreate,
      image: [] // Khởi tạo mảng ảnh
    })) || [];
    this.totalItems = res?.totalItems || assets.length;
    this.source.load(assets).then(() => {
      // 📌 Auto chọn dòng đầu tiên nếu có dữ liệu
      if (assets.length > 0) {
        this.selectedAsset = assets[0];
        this.onAssetSelect({ data: assets[0] });
      } else {
        this.selectedAsset = null;
      }
    });
    this.loadImagesForAll(assets);  // Load ảnh như cũ
    this.isLoading = false;
  },
  error: err => {
    this.toastrService.danger('Lỗi khi tải dữ liệu!', 'Thất bại');
    console.error(err);
    this.isLoading = false;
  }
});

  }

  onAssetSelect(event: any) {
    this.selectedAsset = event?.data || null;
  }
async saveAsset() {
    if (this.listAdd.length === 0 && this.listEdit.length === 0) {
      this.toastrService.warning('Không có tài sản nào cần lưu!', 'Thông báo');
      return;
    }

    const missingNameIds = [...this.listAdd, ...this.listEdit].filter(item => !item.name).map(item => item.id || item.assetTypeCode);
    const missingPriceIds = [...this.listAdd, ...this.listEdit].filter(item => !item.originalPrice).map(item => item.id || item.assetTypeCode);

    if (missingNameIds.length > 0) {
      this.toastrService.warning(`Dòng thiếu Tên tài sản (ID): ${missingNameIds.join(', ')}`, 'Thông báo');
      return;
    }

    if (missingPriceIds.length > 0) {
      this.toastrService.warning(`Giá gốc không hợp lệ (ID): ${missingPriceIds.join(', ')}`, 'Thông báo');
      return;
    }
  const listAddIds = this.listAdd.map(item => item.id);
  const listEditIds = this.listEdit.map(item => item.assetTypeCode);
  const allIds = [...listAddIds, ...listEditIds];
  const confirmMsg = `Bạn có chắc chắn muốn lưu các tài sản sau?<br><b>${allIds.join(', ')}</b>`;

  const result = await Swal.fire({
    title: 'Xác nhận lưu dữ liệu',
    html: confirmMsg,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy',
  });

  if (!result.isConfirmed) {
    this.toastrService.info('Đã hủy lưu dữ liệu!', 'Thông báo');
    return;
  }

    this.isLoading = true;
    const now = new Date();

    const createCalls = this.listAdd.map(item =>
      this.apiService.createAssetType({
        assetTypeCode: item.id,
        assetTypeName: item.name,
        originAssetTypePrice: item.originalPrice,
        note: item.note || '',
        active: item.isActive,
        inspected: item.inspected,
        createUserCode: 'admin',
        modifyUserCode: 'admin',
        dateCreate: now,
        dateModify: now,
        reason: '',
        changeDetail: '',
      }).toPromise()
    );

    const updateCalls = this.listEdit.map(item =>
      this.apiService.updateAssetType(item.assetTypeCode, {
        assetTypeCode: item.assetTypeCode,
        assetTypeName: item.name,
        originAssetTypePrice: item.originalPrice,
        note: item.note || '',
        active: item.isActive,
        inspected: item.inspected,
        createUserCode: item.createUserCode,
        dateCreate: item.dateCreate,
        modifyUserCode: 'admin',
        dateModify: now,
        reason: '',
        changeDetail: '',
      }).toPromise()
    );

    Promise.all([...createCalls, ...updateCalls])
      .then(() => {
        this.toastrService.success('Đã lưu tài sản thành công!', 'Thành công');
        this.listAdd = [];
        this.listEdit = [];
        this.loadAssets();
      })
      .catch(err => {
        this.toastrService.danger('Lỗi khi lưu dữ liệu!', 'Thất bại');
        console.error(err);
      })
      .finally(() => this.isLoading = false);
  }
triggerUpload() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = (e: any) => this.uploadImage(e.target.files[0]);
  input.click();
}

uploadImage(file: File) {
  if (!file || !this.selectedAsset) return;
  this.apiService.uploadImage(file, this.selectedAsset.id).subscribe({
    next: () => {
      this.toastrService.success('Tải ảnh thành công!', 'Thành công');
      this.loadAssets(); // Load lại dữ liệu
    },
    error: err => {
      this.toastrService.danger('Tải ảnh thất bại!', 'Lỗi');
      console.error(err);
    }
  });
}

viewAllImages() {
  if (!this.selectedAsset || !this.selectedAsset.image?.length) {
    this.toastrService.warning('Không có ảnh để xem!', 'Thông báo');
    return;
  }

  this.dialogService.open(ImageViewerDialogComponent, {
    context: {
      images: this.selectedAsset.image,
      deleteEnabled: true,
      onDeleteImage: async (index: number) => {
        const imageUrl = this.selectedAsset.image[index].imageUrl || this.selectedAsset.image[index];
        if (!imageUrl) {
          this.toastrService.warning('Không tìm thấy URL ảnh!', 'Thông báo');
          return;
        }
        try {
          await this.apiService.deleteImageByUrl(imageUrl).toPromise();
          this.toastrService.success('Xóa ảnh thành công!', 'Thành công');
          this.loadAssets();
        } catch (err) {
            await this.apiService.deleteImageByUrl(imageUrl).toPromise();
          this.toastrService.success('Xóa ảnh thành công!', 'Thành công');
          this.loadAssets();
        }
      }
    }
  });
}

  onCreateConfirm(event: any) {
    if (!event.newData.name) {
      this.toastrService.warning('Vui lòng nhập Tên tài sản!', 'Thông báo');
      event.confirm.reject();
      return;
    }
    if (!event.newData.originalPrice) {
      this.toastrService.warning('Vui lòng nhập Giá gốc!', 'Thông báo');
      event.confirm.reject();
      return;
    }

    const now = new Date();
    const generatedCode = `AST${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    const newItem = {
      id: generatedCode,
      name: event.newData.name,
      note: event.newData.note,
      originalPrice: Number(event.newData.originalPrice),
      isActive: true,
      inspected: 'a',
      createUserCode: 'admin',
      dateCreate: now,
    };
    this.listAdd.push(newItem);
    event.confirm.resolve(newItem);
  }

  onSaveConfirm(event: any) {
    if (!event.newData.name) {
      this.toastrService.warning('Vui lòng nhập Tên tài sản!', 'Thông báo');
      event.confirm.reject();
      return;
    }
    if (!event.newData.originalPrice) {
      this.toastrService.warning('Vui lòng nhập Giá gốc!', 'Thông báo');
      event.confirm.reject();
      return;
    }

    const updatedItem = {
      ...event.newData,
      assetTypeCode: event.data.id,
      createUserCode: event.data.createUserCode,
      dateCreate: event.data.dateCreate,
      inspected: 'a',
      isActive: event.newData.isActive === true || event.newData.isActive === 'true'
    };
    updatedItem.originalPrice = Number(updatedItem.originalPrice);
    const indexInAdd = this.listAdd.findIndex(item => item.id === updatedItem.assetTypeCode);
    if (indexInAdd !== -1) this.listAdd[indexInAdd] = updatedItem;
    else {
      const indexInEdit = this.listEdit.findIndex(item => item.id === updatedItem.assetTypeCode);
      if (indexInEdit !== -1) this.listEdit[indexInEdit] = updatedItem;
      else this.listEdit.push(updatedItem);
    }
    event.confirm.resolve(updatedItem);
  }

  onChangePerPage(value: number) {
    this.pageSize = value;
    this.currentPage = 1;
    this.loadAssets();
  }

  onChangePage(page: number) {
    this.currentPage = page;
    this.loadAssets();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadAssets();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadAssets();
    }
  }

  settings = {
    actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
    add: {
      addButtonContent: '<i class="nb-plus"></i>',
      createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
      confirmCreate: true,
    },
    edit: {
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
      confirmSave: true,
    },
    pager: { display: false },
    columns: {
      id: { title: 'Mã tài sản', type: 'string', editable: false, addable: false },
      name: { title: 'Tên tài sản *', type: 'string', filter: true }, // Cho phép filter
      note: { title: 'Ghi chú', type: 'string', filter: true },
originalPrice: {
  title: 'Giá gốc *',
  type: 'number',
  filter: {
    type: 'custom',
    component: MoneyFilterComponent,
    config: {
      max: 30000000,
    },
  },
  filterFunction: (cell: number, search: string): boolean => {
    if (!search) return true;
    const [minStr, maxStr] = search.split('|');
    const min = parseInt(minStr, 10);
    const max = parseInt(maxStr, 10);
    if (!isNaN(min)) this.filterParams.originalPriceMin = min;
    else delete this.filterParams.originalPriceMin;
    if (!isNaN(max)) this.filterParams.originalPriceMax = max;
    else delete this.filterParams.originalPriceMax;
    this.currentPage = 1;
   
    return true;
  },
  valuePrepareFunction: (value: number) => `${value?.toLocaleString('vi-VN')} đ`,
},

 image: {
      title: 'Ảnh', type: 'html', filter: false, addable: false, editable: false,
      valuePrepareFunction: (imgs: any[]) =>
        imgs?.map(url => `<img src="${url}" width="60" />`).join('') || ''
    },


      isActive: {
        title: 'Trạng thái hoạt động',
         addable: false,
        type: 'html',
        filter: {
          type: 'list', config: {
            selectText: 'Tất cả',
            list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngừng hoạt động' }]
          }
        },
        editor: {
          type: 'list', config: {
            selectText: 'Chọn trạng thái',
            list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngừng hoạt động' }]
          }
        },
        valuePrepareFunction: (value: boolean) => {
          const label = value ? 'Hoạt động' : 'Ngừng hoạt động';
          const color = value ? '#4caf50' : '#f44336';
          return this.sanitizer.bypassSecurityTrustHtml(
            `<div style="background:${color};color:white;padding:6px 12px;border-radius:6px;text-align:center;">${label}</div>`
          );
        },
        sanitize: false,
      },
    },
  };
}
