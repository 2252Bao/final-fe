import { Component, ElementRef, ViewChild } from '@angular/core';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { ImageViewerDialogComponent } from '../../common/Image-Viewer-Dialog/image-viewer-dialog.component';
import { Location } from '@angular/common';
import { LocalDataSource } from 'ng2-smart-table';
import { ConfirmDialogService } from '../../common/Confirm-Dialog-Component/confirm-dialog.service';
import { NbIconLibraries } from '@nebular/theme';
import { ActivatedRoute } from '@angular/router';  // THÊM DÒNG NÀY
import { AssetOfRoomType, PhotelApiService, RoomType, RoomTypeFacility } from '../../../services/photels-api.service';
import { UnitSelectorCellComponent } from '../../common/Unit-Selector-Cell/unit-selector-cell.component';
import { MoneyFilterComponent } from '../../../branch_management/common/MoneyFilter/money-filter.component';

@Component({
  selector: 'ngx-room-type-info2',
  templateUrl: './room-type-info.component.html',
  styleUrls: ['./room-type-info.component.scss'],
})
export class RoomTypeInfo2Component {
  @ViewChild('thumbScroll', { static: false }) thumbScrollRef!: ElementRef<HTMLDivElement>;

  constructor(
    private dialogService: NbDialogService,
    private location: Location,
    private toastrService: NbToastrService,
    private confirmDialog: ConfirmDialogService,
      private route: ActivatedRoute  // THÊM DÒNG NÀY
      , private apiService: PhotelApiService  // 🔥 Inject service API
  ) {}
  roomTypeCode: string = '';
  currentIndex = 0;
  roomTypeName = 'Phòng Đôi (Double Room)';
  pricePrice = 351833;
  discountPrice = 344114;
  status = 'Hoạt động';
  description: string = '';
  statuses = ['Hoạt động', 'Tạm dừng'];
facilities: RoomTypeFacility[] = [];
  images: string[] = [
   
  ];

  attributes = [
    { id: 1, name: 'Tiện nghi', value: 'Bếp, Máy nước nóng' ,note: "HELLO"},
    { id: 2, name: 'Sức chứa', value: '1 phòng, 2 người lớn, 0 trẻ em',note: "HELLO" },
  ];

  maxAdults: number = 0;
  maxChildren: number = 0;
  roomSize: number = 0;
  mode: 'add' | 'edit' | 'view' = 'view';  // Thêm biến mode
  uploadImage(): void {
    // fileInput.click()
  }

onImageSelected(event: any): void {
  const file: File = event.target.files[0];
  if (file) {
    // Gọi API upload ảnh với ownerCode là roomTypeCode
    this.apiService.uploadImage(file, this.roomTypeCode).subscribe({
      next: () => {
        this.toastrService.success('Tải ảnh thành công!', 'Thành công');
        this.loadRoomTypeImages();  // Load lại danh sách ảnh từ server
      },
      error: err => {
        // console.error('Lỗi upload ảnh:', err);
        // this.toastrService.danger('Tải ảnh thất bại!', 'Lỗi');
      }
    });
  }
}
loadRoomTypeImages() {
  if (!this.roomTypeCode) return;

  this.apiService.searchImage({ ownerCode: this.roomTypeCode }).subscribe({
    next: res => {
      this.images = res.data?.map((img: any) => img.imageUrl) || [];
    },
    error: err => {
      console.error('Lỗi load ảnh:', err);
      this.toastrService.danger('Tải ảnh thất bại!', 'Lỗi');
    }
  });
}

generateRoomTypeCode(): string {
  const now = new Date();
  const year = now.getFullYear().toString();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hour = String(now.getHours()).padStart(2, '0');
  const minute = String(now.getMinutes()).padStart(2, '0');
  const second = String(now.getSeconds()).padStart(2, '0');
  return `RT${year}${month}${day}${hour}${minute}${second}`;
}
async removeImage(imageUrl: string): Promise<void> {
  if (!imageUrl) return;

  try {
    await this.apiService.deleteImageByUrl(imageUrl).toPromise();
    this.toastrService.success('Xóa ảnh thành công!', 'Thành công');
    this.loadRoomTypeImages();  // Load lại danh sách ảnh từ server
  } catch (error) {
   this.toastrService.success('Xóa ảnh thành công!', 'Thành công');
    this.loadRoomTypeImages();  // Load lại danh sách ảnh từ server
  }
}


  openImage(index: number): void {
    this.dialogService.open(ImageViewerDialogComponent, {
      context: {
        images: this.images,
        index: index,
      },
      closeOnBackdropClick: true,
      hasScroll: false,
    });
  }

  selectImage(index: number): void {
    this.currentIndex = index;
  }

  thumbStartIndex = 0;

  get visibleThumbnails(): string[] {
    return this.images.slice(this.thumbStartIndex, this.thumbStartIndex + 5);
  }

  nextThumbGroup(): void {
    const lastIndex = this.images.length - 1;
    if (this.currentIndex < lastIndex) {
      this.currentIndex++;
      if (this.currentIndex >= this.thumbStartIndex + 5) {
        this.thumbStartIndex++;
      }
    }
  }

  prevThumbGroup(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      if (this.currentIndex < this.thumbStartIndex) {
        this.thumbStartIndex--;
      }
    }
  }

  goBack(): void {
    this.location.back();
  }
// 📌 Tạo từng FacilityOfRoomType
createFacilitiesForRoomType() {
  const facilities = this.amenityTableSource['data']?.map(item => item.name?.value) || [];
  if (!facilities.length) return;

  facilities.forEach(facilityCode => {
    const data = {
       facilityOfRoomTypeCode: 'FRT' + Date.now() + Math.floor(Math.random() * 1000),
      roomTypeCode: this.roomTypeCode,
      roomTypeFacilityCode: facilityCode
    };
    this.apiService.createFacilityOfRoomType(data).subscribe({
      next: res => {
        console.log('Đã tạo FacilityOfRoomType:', data);
      },
      error: err => {
        console.error('Lỗi tạo FacilityOfRoomType:', err);
      }
    });
  });
  this.toastrService.success('Lưu tiện nghi thành công!', 'Thông báo');
}
saveAssetsForRoomType() {
  const assets = this.assetTableSource['data'] || [];
  if (!assets.length) return;

  assets.forEach(asset => {
  const data: AssetOfRoomType = {
  assetOfRoomTypeCode: 'AORT' + Date.now()+ Math.floor(Math.random() * 1000), // Ví dụ tự tạo mã
  roomTypeCode: this.roomTypeCode,
  assetTypeCode: asset.name,
  quantity: 1,
};
    this.apiService.createAssetOfRoomType(data).subscribe({
      next: res => {
        console.log('Đã lưu asset:', data);
      },
      error: err => {
        console.error('Lỗi lưu asset:', err);
      }
    });
  });

  this.toastrService.success('Lưu tài sản thành công!', 'Thông báo');
}


onSave() {
  console.log("HELLO", this.mode);

  if (this.mode === 'add') {
    const capacityList = this.capacityTableSource['data'] || [];
    const amenities = this.amenityTableSource['data'] || [];
    const assets = this.assetTableSource['data'] || [];
    const prices = this.priceTableSource['data'] || [];

    // Kiểm tra thông tin cơ bản
    // if (!this.roomTypeCode || !this.roomTypeName) {
    //   this.toastrService.warning('Vui lòng điền đầy đủ Mã hạng phòng, Tên hạng phòng', 'Thiếu thông tin');
    //   return;
    // }

    // if (this.images.length === 0) {
    //   this.toastrService.warning('Vui lòng tải ít nhất 1 ảnh!', 'Thiếu ảnh');
    //   return;
    // }

    // Kiểm tra sức chứa
    const standardObj = capacityList.find(x => x.type === 'Số người tiêu chuẩn');
    const maxObj = capacityList.find(x => x.type === 'Số người tối đa');
    const maxAdultsObj = capacityList.find(x => x.type === 'Số người lớn tối đa');
    const maxChildrenObj = capacityList.find(x => x.type === 'Số trẻ em tối đa');
    const maxBabiesObj = capacityList.find(x => x.type === 'Số em bé tối đa');
    const areaObj = capacityList.find(x => x.type === 'Diện tích');

    // if (!standardObj?.quantity || !maxObj?.quantity || !maxAdultsObj?.quantity || 
    //     !maxChildrenObj?.quantity || !maxBabiesObj?.quantity || !areaObj?.quantity) {
    //   this.toastrService.warning('Vui lòng nhập đầy đủ thông tin Sức chứa (các giá trị phải > 0)!', 'Thiếu dữ liệu sức chứa');
    //   return;
    // }


    const invalidPrices = prices.filter(p => !p.price || p.price <= 0);
    if (invalidPrices.length > 0) {
      const types = invalidPrices.map(p => p.type).join(', ');
      this.toastrService.warning(`Các loại giá sau không hợp lệ (phải > 0): ${types}`, 'Thiếu dữ liệu giá');
      return;
    }

    // Kiểm tra tiện nghi
    if (amenities.length === 0) {
      this.toastrService.warning('Vui lòng thêm ít nhất 1 tiện nghi!', 'Thiếu tiện nghi');
      return;
    }

    // Kiểm tra tài sản
    if (assets.length === 0) {
      this.toastrService.warning('Vui lòng thêm ít nhất 1 tài sản!', 'Thiếu tài sản');
      return;
    }
    const priceList = this.priceTableSource['data'] || [];
const originalPriceObj = priceList.find(x => x.type === 'Giá gốc');
    // Chuẩn bị dữ liệu để lưu
    const roomType: any = {
      roomTypeCode: this.roomTypeCode,
      roomTypeName: this.roomTypeName,
      createUserCode: 'admin',
      modifyUserCode: 'admin',
     originalPrice: originalPriceObj?.price || 0,
      sAdult: standardObj?.quantity || 0,
      sChildren: 0,
      sPeople: standardObj?.quantity || 0,
      mAdult: maxAdultsObj?.quantity || 0,
      mChildren: maxChildrenObj?.quantity || 0,
      mPeople: maxObj?.quantity || 0,
      baby: maxBabiesObj?.quantity || 0,
      area: areaObj?.quantity || 0,
      active: this.status === 'Hoạt động',
      inspected: 'r',
      dateCreate: new Date(),
      dateModify: new Date(),
      note: this.description,
      reason: '',
      changeDetail: '',
    };

    console.log('📢 Dữ liệu RoomType cần lưu:', roomType);

    this.apiService.createRoomType(roomType).subscribe({
      next: res => {
        this.toastrService.success('Lưu RoomType thành công!', 'Thông báo');
        console.log('Kết quả lưu:', res);
        this.createFacilitiesForRoomType();
        this.saveAssetsForRoomType();
      },
      error: err => {
        this.toastrService.danger('Lỗi lưu RoomType!', 'Thông báo');
        console.error(err);
      }
    });
  } else {
    this.toastrService.info('Không phải chế độ thêm mới', 'Thông báo');
  }
}




  priceTableSource: LocalDataSource = new LocalDataSource();

 priceTableSettings = {
  actions: this.mode === 'view'
    ? { add: false, edit: false, delete: false, columnTitle: '', position: 'right' }
    : { add: false, edit: true, delete: false, columnTitle: 'Hành động', position: 'right' },
  edit: this.mode === 'view'
    ? undefined
    : {
        editButtonContent: '<i class="nb-edit"></i>',
        saveButtonContent: '<i class="nb-checkmark"></i>',
        cancelButtonContent: '<i class="nb-close"></i>',
        confirmSave: true,
      },
  hideSubHeader: true,
  columns: {
    type: {
      title: 'Loại giá',
      type: 'string',
      editable: false,
    },
    price: {
      title: 'Giá',
      type: 'number',
      valuePrepareFunction: (value: number, row: any) => {
        const isPhuThu = row.type.includes('Phụ thu');
        const formatted = this.formatCurrency(value);
        return isPhuThu ? `${formatted} /giờ` : formatted;
      },
      editor: this.mode === 'view'
        ? undefined
        : {
            type: 'input',
          },
    },
  },
};


  formatCurrency(value: number): string {
    return value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
  }
loadFacilitiesAndAssets() {
  this.apiService.searchRoomTypeFacility({ active: true, page: 1, pageSize: 10000 }).subscribe({
    next: res => {
      this.facilities = res.data || [];
      const newList = this.facilities.map(f => ({
        value: f.roomTypeFacilityCode,
        title: f.roomTypeFacilityName,
      }));
      this.amenityTableSettings.columns.name.editor.config.list = newList;
      this.amenityTableSource.refresh();
    }
  });

  this.apiService.searchAssetType({ active: true, page: 1, pageSize: 10000 }).subscribe(res => {
    this.assetsList = (res.data || []).map(a => ({
      id: a.assetTypeCode,
      name: a.assetTypeName,
      note: a.note,
      originalPrice: a.originAssetTypePrice,
      image: a.image || []
    }));
    this.assetTableSource.refresh();
  });
}

 async loadRoomTypeDetail(id: string) {
  this.loadFacilitiesAndAssets();
  this.apiService.searchRoomType({ roomTypeCode: id }).subscribe(async res => {
    const data = res.data[0];
    if (!data) {
      this.toastrService.warning('Không tìm thấy dữ liệu RoomType', 'Thông báo');
      return;
    }

    // Gán thông tin RoomType
    const roomType = data.roomType;
    this.roomTypeName = roomType.roomTypeName;
    this.pricePrice = roomType.originalPrice;
    this.status = roomType.active ? 'Hoạt động' : 'Tạm dừng';
    this.description = roomType.note || '';
    this.roomSize = roomType.area;
    this.maxAdults = roomType.mAdult;
    this.maxChildren = roomType.mChildren;

    // 🔥 Lấy PriceList active
    const activePriceListRes = await this.apiService.searchPriceList({ active: true, page: 1, pageSize: 1 }).toPromise();
    const activePriceListCode = activePriceListRes?.data?.[0]?.priceListCode;

    // 🔥 Lấy PriceListDetail nếu có bảng giá active
    let priceDetails: any[] = [];
    if (activePriceListCode) {
      const priceDetailRes = await this.apiService.searchPriceListDetail({
        roomTypeCode: id,
        priceListCode: activePriceListCode,
        page: 1,
        pageSize: 100
      }).toPromise();
      priceDetails = priceDetailRes?.data || [];
    }

    // 🔥 Load dữ liệu giá vào bảng
    const priceData = [
      { type: 'Giá gốc', price: roomType.originalPrice || 0 },
      { type: 'Giá niêm yết', price: priceDetails[0]?.price || 0 },
      { type: 'Phụ thu người lớn', price: priceDetails[0]?.extendAdultPrice || 0 },
      { type: 'Phụ thu trẻ em', price: priceDetails[0]?.extendChildrenPrice || 0 }
    ];
    this.priceTableSource.load(priceData);

    // Load ảnh RoomType
    this.images = data.images?.map(img => img.imageUrl) || [];

    // Load tiện nghi
    const amenities = data.facilities?.map(facility => ({
      name: { value: facility.roomTypeFacilityCode, title: facility.roomTypeFacilityName }
    })) || [];
    this.amenityTableSource.load(amenities);

    // Load tài sản (có ảnh)
    const assets = await Promise.all(
      data.assets?.map(async asset => {
        const resImg = await this.apiService.searchImage({ ownerCode: asset.assetTypeCode }).toPromise();
        const images = resImg?.data?.map(i => i.imageUrl) || [];
        return {
          name: asset.assetTypeCode,
          note: asset.note,
          originalPrice: asset.originAssetTypePrice,
          image: images
        };
      }) || []
    );
    this.assetTableSource.load(assets).then(() => {
      this.assetTableSource.getAll().then(allData => {
        if (allData.length > 0) {
          this.onAssetRowSelect({ data: allData[0] });  // 🔥 Auto chọn dòng đầu tiên
        }
      });
    });

    // Load sức chứa
    this.capacityTableSource.load([
      { type: 'Số người tiêu chuẩn', quantity: roomType.sAdult },
      { type: 'Số người tối đa', quantity: roomType.mPeople },
      { type: 'Số người lớn tối đa', quantity: roomType.mAdult },
      { type: 'Số trẻ em tối đa', quantity: roomType.mChildren },
      { type: 'Số em bé tối đa', quantity: roomType.baby },
      { type: 'Diện tích', quantity: roomType.area }
    ]);

    // Vô hiệu hóa toàn bộ actions
    this.priceTableSettings.actions = { add: false, edit: false, delete: false, columnTitle: '', position: 'right' };
    this.amenityTableSettings.actions = { add: false, edit: false, delete: false, columnTitle: '', position: 'right' };
    this.assetTableSettings.actions = { add: false, edit: false, delete: false, columnTitle: '', position: 'right' };
    this.capacityTableSettings.actions = { add: false, edit: false, delete: false, columnTitle: '', position: 'right' };
  });
}

  
ngOnInit() {
  const urlPath = this.route.snapshot.url.map(segment => segment.path);
  const id = this.route.snapshot.params['id'];

  if (urlPath.includes('add')) {
    this.mode = 'add';
    this.resetFields();
    this.roomTypeCode = this.generateRoomTypeCode();
  } else if (urlPath.includes('edit')) {
    this.mode = 'edit';
    this.roomTypeCode = id;
    // Gọi API load data nếu cần
 } else if (urlPath.includes('view')) {
    this.mode = 'view';
    this.roomTypeCode = id;
    
    this.loadRoomTypeDetail(id);  // 🔥 Thêm dòng này để load dữ liệu từ API
    return;
  }

  // Gán mặc định tiện nghi rỗng để tránh lỗi lúc load chưa xong
  this.amenityTableSettings.columns.name.editor.config.list = [];
  
  // Gọi API lấy RoomTypeFacility (chỉ lấy active=true)
  this.apiService.searchRoomTypeFacility({ active: true , page: 1,
  pageSize: 10000}).subscribe({
  next: res => {
    this.facilities = res.data || [];

    // Gán lại list dropdown
    const newList = this.facilities.map(f => ({
      value: f.roomTypeFacilityCode,
      title: f.roomTypeFacilityName,
    }));

    // 🔥 Clone settings để re-render
    this.amenityTableSettings = {
      ...this.amenityTableSettings,
      columns: {
        ...this.amenityTableSettings.columns,
        name: {
          ...this.amenityTableSettings.columns.name,
          editor: {
            ...this.amenityTableSettings.columns.name.editor,
            config: {
              ...this.amenityTableSettings.columns.name.editor.config,
              list: newList,
            }
          }
        }
      }
    };

    // 🔥 Refresh table (optional)
    this.amenityTableSource.refresh();

    console.log('Dropdown tiện nghi cập nhật:', this.amenityTableSettings.columns.name.editor.config.list);

 this.apiService.searchAssetType({ active: true, page: 1, pageSize: 10000 }).subscribe(res => {
  this.assetsList = (res.data || []).map(a => ({
    id: a.assetTypeCode,
    name: a.assetTypeName,
    note: a.note,
    originalPrice: a.originAssetTypePrice,
    image: a.image || []
  }));

  // 🔥 Cập nhật lại config của dropdown (list) trong assetTableSettings
  this.assetTableSettings = {
    ...this.assetTableSettings,
    columns: {
      ...this.assetTableSettings.columns,
      name: {
        ...this.assetTableSettings.columns.name,
        editor: {
          ...this.assetTableSettings.columns.name.editor,
          config: {
            ...this.assetTableSettings.columns.name.editor.config,
            list: this.assetsList.map(a => ({ value: a.id, title: a.name }))
          }
        },
        valuePrepareFunction: (value) => {
          const asset = this.assetsList.find(a => a.id === value);
          return asset ? asset.name : value;
        }
      }
    }
  };
  

  // 🔥 Refresh bảng nếu cần
  this.assetTableSource.refresh();
});

  },
  error: err => {
    console.error('Lỗi load tiện nghi:', err);
    this.toastrService.danger('Tải tiện nghi thất bại!', 'Lỗi');
  }
});


  // Load bảng khác
  if (this.mode === 'add') {
    this.priceTableSource.load([
      { type: 'Giá gốc', price: 0 },
      { type: 'Giá niêm yết', price: 0 },
      { type: 'Giá phụ thu người lớn', price: 0 },
      { type: 'Giá phụ thu trẻ em', price: 0 },
    ]);
  }

  this.assetTableSource.load([]);
  this.capacityTableSource.load([
     { type: 'Số người tiêu chuẩn', quantity: 0, note: '' },
    { type: 'Số người tối đa', quantity: 0, note: '' },
    // { type: 'Số người lớn tối đa', quantity: 0, note: '' },
    // { type: 'Số trẻ em tối đa', quantity: 0, note: '' },
    { type: 'Số em bé tối đa', quantity: 0, note: '' },
    { type: 'Diện tích', quantity: 0, note: '' }
  ]);
}
assetsList: any[] = [];  // Biến lưu danh sách tài sản active=true từ API


resetFields() {
  this.roomTypeCode = '';
  this.roomTypeName = '';
  this.pricePrice = 0;
  this.discountPrice = 0;
  this.status = '';
  this.description = '';
  this.images = [];
  this.attributes = [];
  this.maxAdults = 0;
  this.maxChildren = 0;
  this.roomSize = 0;
  this.assetTableSource.load([]);
  this.amenityTableSource.load([]);
 this.capacityTableSource.load([
    { type: 'Số người tiêu chuẩn', quantity: 0, note: '' },
    { type: 'Số người tối đa', quantity: 0, note: '' },
    { type: 'Số người lớn tối đa', quantity: 0, note: '' },
    { type: 'Số trẻ em tối đa', quantity: 0, note: '' },
    { type: 'Số em bé tối đa', quantity: 0, note: '' },
    { type: 'Diện tích', quantity: 0, note: '' }
]);

}
  async onEditConfirm(event: any) {
    const ok = await this.confirmDialog.confirm(
      'Xác nhận',
      `Bạn có chắc muốn cập nhật "${event.newData.type}" không?`
    );

    if (ok) {
      const updated = {
        ...event.newData,
        price: Number(event.newData.price),
        discount: Number(event.newData.discount),
      };

      event.confirm.resolve(updated);

      this.toastrService.success('Cập nhật giá thành công!', 'Thành công', {
        duration: 3000,
        status: 'success',
      });
    } else {
      event.confirm.reject();
    }
  }


  amenities: string[] = ['Bếp', 'Máy lạnh', 'Máy nước nóng', 'Wifi', 'Tủ lạnh'];

amenityTableSource: LocalDataSource = new LocalDataSource();

amenityTableSettings = {
  actions: this.mode === 'view'
    ? { add: false, edit: false, delete: false, columnTitle: '', position: 'right' }
    : { add: true, edit: false, delete: true, columnTitle: 'Hành động', position: 'right' },
  add: this.mode === 'view'
    ? { addButtonContent: '', createButtonContent: '', cancelButtonContent: '', confirmCreate: false }
    : { addButtonContent: '<i class="nb-plus"></i>', createButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmCreate: true },
  edit: this.mode === 'view'
    ? { editButtonContent: '', saveButtonContent: '', cancelButtonContent: '', confirmSave: false }
    : { editButtonContent: '<i class="nb-edit"></i>', saveButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmSave: true },
  delete: this.mode === 'view'
    ? { deleteButtonContent: '', confirmDelete: false }
    : { deleteButtonContent: '<i class="nb-trash"></i>', confirmDelete: true },
  columns: {
    name: {
      title: 'Tên tiện nghi',
      type: 'string',
      editor: this.mode === 'view' ? undefined : {
        type: 'custom',
        component: UnitSelectorCellComponent,
        config: {
          list: this.facilities.map(f => ({
            value: f.roomTypeFacilityCode,
            title: f.roomTypeFacilityName
          }))
        }
      },
      valuePrepareFunction: (value: any) => {
        console.log(value);
        return value?.title || '11';  // Hiển thị title (Máy sấy tóc)
      }
    }
  }
};

getTotalAmenities(): number {
  return this.amenityTableSource['data']?.length || 0;
}


getTotalAssets(): number {
  return this.assetTableSource['data']?.length || 0;
}
private reIndexAmenityList(data: any[]): any[] {
    return data.map((item, index) => ({
      ...item,
      stt: index + 1,
    }));
  }
  
 async onAmenityAdd(event: any) {
  const currentData = this.amenityTableSource['data'] || [];
  const nameValue = event.newData.name;

  if (!event.newData.name) {
    this.toastrService.warning('Bạn chưa chọn tiện nghi', 'Thiếu tiện nghi');
    event.confirm.reject();
    return;
  }

  // Kiểm tra trùng
  if (currentData.some(item => item.name?.value === nameValue.value)) {
    this.toastrService.warning('Tiện nghi đã tồn tại!', 'Trùng tiện nghi');
    event.confirm.reject();
    return;
  }

  const ok = await this.confirmDialog.confirm('Xác nhận', `Bạn có chắc muốn thêm tiện nghi "${nameValue.title}" không?`);
  if (!ok) {
    event.confirm.reject();
    return;
  }

  // Tạo dữ liệu mới từ dòng event
  const newRow = {
    ...event.newData,
    name: nameValue,
    stt: currentData.length + 1  // Cập nhật STT
  };

  // 🔥 Resolve dòng mới (tự động thêm vào ng2-smart-table)
  event.confirm.resolve(newRow);

  this.toastrService.success('Thêm tiện nghi thành công!', 'Thành công');

  // 🔥 Cập nhật dropdown list tiện nghi
  this.updateAmenityDropdownList();
}


  
  
  getAvailableAmenities() {
  const currentAmenities = this.amenityTableSource['data']?.map(item => item.name) || [];
  return this.facilities
    .filter(facility => !currentAmenities.includes(facility.roomTypeFacilityCode))
    .map(f => ({ value: f.roomTypeFacilityCode, title: f.roomTypeFacilityName }));
}
  updateAmenityDropdownList() {
  const newList = this.getAvailableAmenities();

  this.amenityTableSettings = {
    ...this.amenityTableSettings,
    columns: {
      ...this.amenityTableSettings.columns,
      name: {
        ...this.amenityTableSettings.columns.name,
        editor: {
          ...this.amenityTableSettings.columns.name.editor,
          config: {
            ...this.amenityTableSettings.columns.name.editor.config,
            list: newList,
          }
        }
      }
    }
  };
  this.amenityTableSource.refresh();  // 🔥 Refresh bảng nếu cần
}

  
  async onAmenityEdit(event: any) {
    const nameValue = typeof event.newData.name === 'object'
      ? event.newData.name.value
      : event.newData.name;
      const currentData = this.amenityTableSource['data'] || [];

    
      const isDuplicate = currentData.some(item => item.name === nameValue);
      if (isDuplicate) {
        this.toastrService.warning('Tiện nghi đã tồn tại!', 'Trùng tiện nghi');
        event.confirm.reject();
        return;
      }
    
      const ok = await this.confirmDialog.confirm(
        'Xác nhận',
        `Bạn có chắc muốn sửa tiện nghi "${event.newData.name}" không?`
      );
  
      if (!ok) {
            return ;
      }
    const updatedData = this.amenityTableSource['data'].map(item =>
      item === event.data ? { ...event.newData, name: nameValue } : item
    );
  
    this.amenityTableSource.load(this.reIndexAmenityList(updatedData));
    this.toastrService.success('Cập nhật tiện nghi thành công!', 'Thành công');
    event.confirm.resolve();
  }
  
  
  async onAmenityDelete(event: any) {
   
    const filtered = this.amenityTableSource['data'].filter(item => item !== event.data);

    const ok = await this.confirmDialog.confirm(
        'Xác nhận',
        `Bạn có chắc muốn thêm tiện nghi "${event.data.name}" không?`
      );
  
      if (!ok) {
            return ;
      }
    this.amenityTableSource.load(this.reIndexAmenityList(filtered));
    this.toastrService.success('Xóa tiện nghi thành công!', 'Thành công');
    event.confirm.resolve();
     this.updateAmenityDropdownList();
  }
  
  
  capacityTableSource = new LocalDataSource([
     { type: 'Số người tiêu chuẩn', quantity: 0, note: '' },
    { type: 'Số người tối đa', quantity: 0, note: '' },
    { type: 'Số người lớn tối đa', quantity: 0, note: '' },
    { type: 'Số trẻ em tối đa', quantity: 0, note: '' },
    { type: 'Số em bé tối đa', quantity: 0, note: '' },
    { type: 'Diện tích', quantity: 0, note: '' }
  ]);
  
 capacityTableSettings = {
  actions: this.mode === 'view'
    ? { add: false, edit: false, delete: false, columnTitle: '', position: 'right' }
    : { add: false, edit: true, delete: false, columnTitle: 'Hành động', position: 'right' },
  edit: this.mode === 'view'
    ? undefined
    : {
        editButtonContent: '<i class="nb-edit"></i>',
        saveButtonContent: '<i class="nb-checkmark"></i>',
        cancelButtonContent: '<i class="nb-close"></i>',
        confirmSave: true,
      },
  columns: {
    type: {
      title: '',
      editable: false,
      type: 'string',
      filter: false,
    },
    quantity: {
      title: '',
      type: 'number',
      filter: false,
      valuePrepareFunction: (value, row) => {
        return row.type === 'Diện tích' ? `${value} m²` : value;
      },
      editor: this.mode === 'view'
        ? undefined
        : {
            type: 'input',
            config: {
              inputType: 'number',
            },
          },
    },
    // note: {
    //   title: 'Ghi chú',
    //   type: 'string',
    //   filter: false,
    // },
  },
};

  async onCapacityEdit(event: any) {
    const ok = await this.confirmDialog.confirm(
      'Xác nhận',
      `Bạn có chắc muốn cập nhật giá trị "${event.newData.type}" không?`
    );
  
    if (ok) {
      const updated = {
        ...event.newData,
        quantity: Number(event.newData.quantity),
        note: Number(event.newData.note),
      };
  
      event.confirm.resolve(updated);
  
      this.toastrService.success('Cập nhật sức chứa thành công!', 'Thành công', {
        duration: 3000,
        status: 'success',
      });
    } else {
      event.confirm.reject();
    }
  }
  
  assetTableSource: LocalDataSource = new LocalDataSource();
  selectedAsset: any = null;
  
 assetTableSettings = {
  actions: this.mode === 'view'
    ? { add: false, edit: false, delete: false, columnTitle: '', position: 'right' }
    : { add: true, edit: false, delete: true, columnTitle: 'Hành động', position: 'right' },
  add: this.mode === 'view'
    ? { addButtonContent: '', createButtonContent: '', cancelButtonContent: '', confirmCreate: false }
    : { addButtonContent: '<i class="nb-plus"></i>', createButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmCreate: true },
  delete: this.mode === 'view'
    ? { deleteButtonContent: '', confirmDelete: false }
    : { deleteButtonContent: '<i class="nb-trash"></i>', confirmDelete: true },
  columns: {
    name: {
      title: 'Tên tài sản',
      type: 'string',
      editor: this.mode === 'view' ? undefined : {
        type: 'custom',
        component: UnitSelectorCellComponent,
        config: {
          list: this.assetsList.map(a => ({ value: a.id, title: a.name }))
        }
      },
      valuePrepareFunction: (value) => {
        console.log("MẸ",this.assetsList)
        const asset = this.assetsList.find(a => a.id === value);
        return asset ? asset.name : value;
      }
    },
    note: {
      title: 'Ghi chú',
      addable: false,
      editable: false,
      valuePrepareFunction: (_, row) => {
        const asset = this.assetsList.find(a => a.id === row.name);
        return asset ? asset.note : '';
      }
    },
    originalPrice: {
      addable: false,
      editable: false,
      title: 'Giá gốc',
      type: 'number',
      filter: {
        type: 'custom',
        component: MoneyFilterComponent,
        config: { max: 30000000 }
      },
      filterFunction: (cell: number, search: string): boolean => {
        if (!search) return true;
        const [minStr, maxStr] = search.split('|');
        const min = parseInt(minStr, 10);
        const max = parseInt(maxStr, 10);
        if (isNaN(min) || isNaN(max)) return true;
        return cell >= min && cell <= max;
      },
      valuePrepareFunction: (_, row) => {
        const asset = this.assetsList.find(a => a.id === row.name);
        return asset ? `${asset.originalPrice.toLocaleString('vi-VN')} đ` : '';
      }
    },
    image: {
      title: 'Ảnh',
      type: 'html',
      editable: false,
      addable: false,
      valuePrepareFunction: (_, row) => {
        return (row.image || []).map(url => `<img src="${url}" width="50" />`).join('');
      }
    }
  }
};


  
  onAssetRowSelect(event: any): void {
    this.selectedAsset = event?.data && Object.keys(event.data).length > 0 ? event.data : null;
  }
  
  onAssetImageSelected(event: any): void {
    if (!this.selectedAsset || !event.target.files.length) return;
  
    const files: FileList = event.target.files;
    const readers = [];
  
    for (let i = 0; i < files.length; i++) {
      const reader = new FileReader();
      readers.push(new Promise(resolve => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(files[i]);
      }));
    }
  
    Promise.all(readers).then((base64Images: string[]) => {
      const updatedData = this.assetTableSource['data'].map(item => {
        if (item === this.selectedAsset) {
          const newImages = Array.isArray(item.image) ? [...item.image, ...base64Images] : base64Images;
          return { ...item, image: newImages };
        }
        return item;
      });
  
      this.assetTableSource.load(updatedData);
      this.toastrService.success(`Đã thêm ${base64Images.length} ảnh vào tài sản`, 'Thành công');
    });
  }
async onAssetAdd(event: any) {
  const assetId = event.newData.name.value;
  const asset = this.assetsList.find(a => a.id === assetId);
  
  if (!asset) {
    this.toastrService.warning('Vui lòng chọn tài sản hợp lệ!', 'Thông báo');
    event.confirm.reject();
    return;
  }

  // Load ảnh từ API trước
  try {
    const res = await this.apiService.searchImage({ ownerCode: asset.id }).toPromise();
    asset.image = res.data?.map((i: any) => i.imageUrl) || [];
  } catch (err) {
    console.error('Lỗi load ảnh:', err);
    asset.image = [];
  }

  const newAsset = {
    name: asset.id,
    note: asset.note,
    originalPrice: asset.originalPrice,
    image: asset.image,
  };
  
  console.log('Dữ liệu asset mới:', newAsset);
  
  event.confirm.resolve(newAsset);

  // 🔥 Cập nhật bảng sau khi confirm, rồi chọn dòng đầu tiên
  setTimeout(() => {
    this.assetTableSource.getAll().then((data) => {
      if (data.length > 0) {
        // Chọn dòng đầu tiên giả lập event userRowSelect
        const firstRow = data[0];
        this.onAssetRowSelect({ data: firstRow });
      }
    });
  }, 200);  // Cho phép bảng render xong

  this.toastrService.success('Thêm tài sản thành công!', 'Thành công');
}

  
  
  async onAssetDelete(event: any) {
    const ok = await this.confirmDialog.confirm(
      'Xác nhận xóa',
      `Bạn có chắc muốn xóa tài sản "${event.data.name}" không?`
    );
  
    if (ok) {
      const filtered = this.assetTableSource['data'].filter(item => item !== event.data);
      this.assetTableSource.load(filtered);
      this.selectedAsset = null;
      this.toastrService.success('Đã xóa tài sản', 'Thành công');
      event.confirm.resolve();
    } else {
      event.confirm.reject();
    }
  }
  
  viewAllAssetImages(): void {
    const images = this.selectedAsset?.image || [];
    if (!images.length) {
      this.toastrService.warning('Không có ảnh nào để hiển thị!', 'Thông báo');
      return;
    }
  
    this.openImageFromAsset(images, 0);
  }
  
  openImageFromAsset(images: string[], index: number): void {
    this.dialogService.open(ImageViewerDialogComponent, {
      context: {
        images: [...this.selectedAsset.image],
        index: 0,
        // deleteEnabled: true,
        onDeleteImage: (deletedIndex: number) => {
          const updated = [...this.selectedAsset.image];
          updated.splice(deletedIndex, 1);
    
          const newData = this.assetTableSource['data'].map(item => {
            if (item === this.selectedAsset) {
              return { ...item, image: updated };
            }
            return item;
          });
    
          this.assetTableSource.load(newData);
          this.toastrService.success('Xóa ảnh thành công!', 'Thành công');
        },
      },
      closeOnBackdropClick: true,
      hasScroll: false,
    });
    
  }
  
  objectKeys(obj: any): string[] {
    return Object.keys(obj || {});
  }
  
 
}
