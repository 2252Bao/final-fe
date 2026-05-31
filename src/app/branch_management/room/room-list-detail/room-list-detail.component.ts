import { Component, ElementRef, ViewChild } from '@angular/core';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { ImageViewerDialogComponent } from '../../common/Image-Viewer-Dialog/image-viewer-dialog.component';
import { Location } from '@angular/common';
import { LocalDataSource } from 'ng2-smart-table';
import { ConfirmDialogService } from '../../common/Confirm-Dialog-Component/confirm-dialog.service';
import { NbIconLibraries } from '@nebular/theme';
import { PhotelApiService } from '../../../services/photels-api.service';
import { ActivatedRoute } from '@angular/router';
@Component({
  selector: 'ngx-room-list-detail',
  templateUrl: './room-list-detail.component.html',
  styleUrls: ['./room-list-detail.component.scss'],
})
export class RoomListDetailComponent {
  @ViewChild('thumbScroll', { static: false }) thumbScrollRef!: ElementRef<HTMLDivElement>;

  constructor(
    private dialogService: NbDialogService,
    private location: Location,
    private toastrService: NbToastrService,
    private confirmDialog: ConfirmDialogService,
     private route: ActivatedRoute,
    
  private photelApi: PhotelApiService // 👈 THÊM VÀO ĐÂY
  ) {}
  roomTypeCode: string = '';
  currentIndex = 0;
  roomTypeName = 'Phòng Đôi (Double Room)';
  originalPrice = 351833;
  discountPrice = 344114;
  status = 'Hoạt động';
  description: string = '';
  statuses = ['Hoạt động', 'Tạm dừng'];

  images: string[] = [
    'https://pix8.agoda.net/hotelImages/198/1984611/1984611_17022514050051247963.jpg?ca=6&ce=1&s=1024x',
    'https://pix8.agoda.net/property/1984611/879154699/88620598e1c45a371c58b7eba123c8f1.jpeg?ce=0&s=1024x',
    'https://pix8.agoda.net/hotelImages/1984611/-1/7151477eb80d89d37eb82f6c4ec8b91c.jpg?ca=9&ce=1&s=1024x',
    'https://pix8.agoda.net/hotelImages/1984611/-1/9c018eef8f27cd29e9d61987d0113cd3.jpg?ce=0&s=1024x',
    'https://pix8.agoda.net/hotelImages/198/1984611/1984611_17022511240051246471.jpg?ca=6&ce=1&s=1024x',
    'https://q-xx.bstatic.com/xdata/images/hotel/max1024x768/599992373.jpg?k=6bb0b49758454ded5b0b3bf4e4ed396381856c334f05ad01cf365e5f6ea01e90&o=&s=1024x',
  ];

  attributes = [
    { id: 1, name: 'Tiện nghi', value: 'Bếp, Máy nước nóng' },
    { id: 2, name: 'Sức chứa', value: '1 phòng, 2 người lớn, 0 trẻ em' },
  ];

  maxAdults: number = 0;
  maxChildren: number = 0;
  roomSize: number = 0;
  
  roomCategory: string = '';
  roomArea: string = '';
  roomStatus: string = '';
  roomStatuses = ['Sửa chữa', 'Đang có khách', 'Chờ vệ sinh', 'Đang vệ sinh', 'Chờ sửa chữa'];
  roomAreas = ['Khu A', 'Khu B', 'Khu VIP', 'Tầng 1', 'Tầng 2']; // ví dụ
  roomCategories = ['Standard', 'Deluxe', 'Suite']; // ví dụ
  
  selectedAsset: any = null;

  uploadImage(): void {
    // fileInput.click()
  }

  onImageSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const imageUrl = reader.result as string;
        this.images.push(imageUrl);
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(index: number): void {
    this.images.splice(index, 1);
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

  priceTableSource: LocalDataSource = new LocalDataSource();

  priceTableSettings = {
    actions: {
      add: false,
      delete: false,
      edit: false,
      columnTitle: 'Hành động',
      position: 'left',
    },
    edit: {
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
      original: {
        title: 'Giá',
        type: 'number',
        valuePrepareFunction: (value: number, row: any) => {
          const isPhuThu = row.type.includes('Phụ thu');
          const formatted = this.formatCurrency(value);
          return isPhuThu ? `${formatted} /giờ` : formatted;
        },
        editor: {
          type: 'input',
        },
      },
      
    },
  };

  formatCurrency(value: number): string {
    return value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
  }
  
async ngOnInit() {
  const roomCode = this.route.snapshot.paramMap.get('id');
  if (!roomCode) return;

  try {
    const res = await this.photelApi.searchRoom({ RoomCode: roomCode }).toPromise();
    const room = res?.data?.[0];
    if (!room) return;

    this.roomTypeCode = room.roomCode;
    this.roomTypeName = room.roomName;
    this.roomCategory = room.roomTypeName;
    this.roomArea = room.areaName;
    this.roomStatus = room.roomStatus;
    this.originalPrice = room.originalPrice;
    this.discountPrice = room.listedPrice;
    this.status = room.active ? 'Hoạt động' : 'Tạm dừng';
    this.maxAdults = room.sPeople;
    this.maxChildren = room.mPeople;
    this.roomSize = room.area;

    this.priceTableSource.load([
      { type: 'Giá gốc', original: room.originalPrice },
      { type: 'Giá niêm yết', original: room.listedPrice },
      { type: 'Giá phụ thu người lớn', original: room.extendAdultPrice },
      { type: 'Giá phụ thu trẻ em', original: room.extendChildrenPrice },
    ]);
await this.photelApi.checkAndAddMissingAssets(roomCode).toPromise();
    const [roomTypeRes, assetRoomRes] = await Promise.all([
      this.photelApi.searchRoomType({ RoomTypeCode: room.roomTypeCode }).toPromise(),
      this.photelApi.getAssetOfRoomByRoomCode(roomCode).toPromise()
    ]);

    const detail = roomTypeRes?.data?.[0];
    if (!detail) return;

    this.description = detail.roomType?.note ?? '';
    this.maxAdults = detail.roomType?.mAdult;
    this.maxChildren = detail.roomType?.mChildren;
    this.roomSize = detail.roomType?.area;

    const facilities = (detail.facilities || []).map((f: any, i: number) => ({
      stt: i + 1,
      name: f.roomTypeFacilityName,
      note: f.note,
    }));
    this.amenityTableSource.load(facilities);

    const assetMap = new Map(
      (assetRoomRes as any[]).map(ar => [ar.assetTypeCode, ar])
    );

    const assets = await Promise.all(
      (detail.assets || []).map(async (asset: any) => {
        const assetOfRoom = assetMap.get(asset.assetTypeCode);
        const resImg = await this.photelApi.searchImage({ ownerCode: asset.assetTypeCode }).toPromise();
        const images = resImg?.data?.map((i: any) => i.imageUrl) || [];
        console.log(assetOfRoom)
        return {
          assetOfRoomCode: assetOfRoom?.assetOfRoomCode,
          name: asset.assetTypeName,
          description: asset.note,
          image: images,
          originalPrice: asset.originAssetTypePrice,
          depreciation: assetOfRoom?.depreciationRate ?? 0,
       compensationPrice: asset.originAssetTypePrice - (asset.originAssetTypePrice * ((assetOfRoom?.depreciationRate ?? 0) / 100)),
          status: this.mapConditionToStatus(assetOfRoom?.condition || 'Mới'),
        };
      })
    );

    this.assetTableSource.load(assets);
    if (assets.length > 0) {
      this.selectedAsset = assets[0];
      this.onAssetRowSelect({ data: assets[0] });
    }

    this.capacityTableSource.load([
      { type: 'Số người tiêu chuẩn', quantity: detail.roomType?.sPeople, note: '' },
      { type: 'Số người tối đa', quantity: detail.roomType?.mPeople, note: '' },
    ]);

    this.images = (detail.images || []).map((img: any) => img.imageUrl);

    // Cấu hình tiện nghi (sau khi amenityTableSettings đã khởi tạo)
    this.amenityTableSettings.columns.name.editor.config.list = this.amenities.map(name => ({
      value: name,
      title: name,
    }));
  } catch (error) {
    console.error('🔥 Lỗi khi tải dữ liệu phòng chi tiết:', error);
    this.toastrService.danger('Không thể tải dữ liệu phòng!', 'Lỗi');
  }

  // Fallback tiện nghi nếu trống
  const defaultAmenities = [
    { stt: 1, name: 'Bếp', note: 'Bếp điện từ 2 vòng nhiệt' },
    { stt: 2, name: 'Máy lạnh', note: 'Inverter, tiết kiệm điện' },
    { stt: 3, name: 'Wifi', note: 'Tốc độ cao, miễn phí' },
  ];
  if (!this.amenityTableSource.count()) {
    this.amenityTableSource.load(defaultAmenities);
  }

  // Sự kiện xem ảnh
  window.addEventListener('view-asset-image', (event: any) => {
    const { images, index } = event.detail;
    this.dialogService.open(ImageViewerDialogComponent, {
      context: { images, index },
      closeOnBackdropClick: true,
      hasScroll: false,
    });
  });
}


mapConditionToStatus(condition: string): string {
  const map = {
    'Đang sử dụng': 'Đang sử dụng',
    'Cần sửa chữa': 'Cần sửa chữa',
    'Đang sửa chữa': 'Đang sửa chữa',
  };
  return map[condition] || 'Đang sử dụng';
}
  async onEditConfirm(event: any) {
    const ok = await this.confirmDialog.confirm(
      'Xác nhận',
      `Bạn có chắc muốn cập nhật "${event.newData.type}" không?`
    );

    if (ok) {
      const updated = {
        ...event.newData,
        original: Number(event.newData.original),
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
  actions: {
    add: false,
    edit: false,
    delete: false,
    position: 'right',
    columnTitle: 'Hành động',
  },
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
  delete: {
    deleteButtonContent: '<i class="nb-trash"></i>',
    confirmDelete: true,
  },
  columns: {
    stt: {
      title: 'STT',
      type: 'number',
      editable: false,
      addable: false,
      width: '80px',
    },
    name: {
      title: 'Tên tiện nghi',
      type: 'html',
      editor: {
        type: 'list',
        config: {
          list: [],
        },
      },
    },
    note: {
      title: 'Ghi chú',
      type: 'string',
      editor: {
        type: 'input',
      },
    },
  },
};
private reIndexAmenityList(data: any[]): any[] {
    return data.map((item, index) => ({
      ...item,
      stt: index + 1,
    }));
  }
  
  async onAmenityAdd(event: any) {
    const currentData = this.amenityTableSource['data'] || [];
  
    const nameValue = typeof event.newData.name === 'object'
      ? event.newData.name.value
      : event.newData.name;
  
    const isDuplicate = currentData.some(item => item.name === nameValue);

    if(!event.newData.name){
        this.toastrService.warning('Bạn chưa chọn tiện nghi',"Thiếu tiện nghi");
        event.confirm.reject();
        return;
      }
    if (isDuplicate) {
      this.toastrService.warning('Tiện nghi đã tồn tại!', 'Trùng tiện nghi');
      event.confirm.reject();
      return;
    }
    const ok = await this.confirmDialog.confirm(
        'Xác nhận',
        `Bạn có chắc muốn thêm tiện nghi "${event.newData.name}" không?`
      );
  
      if (!ok) {
            return ;
      }
    const newDataRaw = [...currentData, { name: nameValue }];
    const newData = this.reIndexAmenityList(newDataRaw);
  
    this.amenityTableSource.load(newData);
    event.confirm.reject();
    this.toastrService.success('Thêm tiện nghi thành công!', 'Thành công');
  
    // ✅ Truyền lại dòng vừa thêm để tránh bị add lại lần nữa
  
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
  }
  
  
  capacityTableSource = new LocalDataSource([
    { type: 'Người lớn', quantity: 2, note: 'Tiêu chuẩn' },
    { type: 'Trẻ em', quantity: 1, note: 'Miễn phí dưới 6 tuổi' },
    { type: 'Diện tích', quantity: 0, note: '' },
  ]);
  
  capacityTableSettings = {
    actions: {
      add: false,
      delete: false,
      edit: false,
      columnTitle: 'Hành động',
      position: 'right',
    },
    edit: {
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
        editor: {
          type: 'input',
          config: {
            inputType: 'number', // 👈 chính là dòng này để tạo <input type="number">
          },
        },
        
      },
      note: {
        title: 'Ghi chú',
        type: 'string',
        filter: false,
      },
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
assetTableSettings = {
  actions: {
    add: false,
    delete: false,
    edit: true,
    position: 'right', // 👈 chuyển nút hành động sang bên trái
    columnTitle: 'Cập nhật tài sản', // 👈 đổi tên tiêu đề cột
  },
  edit: {
    confirmSave: true, // 👈 để bạn xử lý sự kiện khi người dùng ấn lưu
    editButtonContent: '<i class="nb-edit"></i>',
    saveButtonContent: '<i class="nb-checkmark"></i>',
    cancelButtonContent: '<i class="nb-close"></i>',
  },
  columns: {
    name: {
      title: 'Tên tài sản',
      type: 'string',
      editable: false, // ❌ không cho sửa
    },
    description: {
      title: 'Mô tả',
      type: 'string',
      editable: false,
    },
    image: {
      title: 'Ảnh',
      type: 'html',
      editable: false,
      valuePrepareFunction: (imageUrls: string[], row: any) => {
        return imageUrls
          .map((url, index) => {
            return `<img 
                      src="${url}" 
                      width="50" height="50" 
                      style="object-fit: cover; margin-right: 4px; border-radius: 4px; cursor: pointer;"
                      onclick="window.dispatchEvent(new CustomEvent('view-asset-image', { detail: { images: ${JSON.stringify(imageUrls)}, index: ${index} } }))"
                    />`;
          })
          .join('');
      },
      filter: false,
    },
    originalPrice: {
      title: 'Giá gốc',
      type: 'number',
      editable: false,
      valuePrepareFunction: (value) => this.formatCurrency(value),
    },
    depreciation: {
      title: '% Khấu hao',
      type: 'number',
      editable: true, // ✅ cho sửa
    },
    compensationPrice: {
      title: 'Giá bồi thường tối đa',
      type: 'number',
      editable: false,
      valuePrepareFunction: (value) => this.formatCurrency(value),
    },
    status: {
      title: 'Tình trạng',
      type: 'string',
      editable: true, // ✅ cho sửa
      editor: {
        type: 'list',
        config: {
          list: [
            { value: 'Đang sử dụng', title: 'Đang sử dụng' },
            { value: 'Cần sửa chữa', title: 'Cần sửa chữa' },
            { value: 'Đang sửa chữa', title: 'Đang sửa chữa' },
          ],
        },
      },
    },
  },
};
onEditAssetConfirm(event: any) {
  const updated = event.newData;
  console.log('🧠 Data đang update:', updated);

  const code = updated.assetOfRoomCode;
  if (!code) {
    this.toastrService.danger('❌ Không tìm thấy mã tài sản để cập nhật!');
    event.confirm.reject();
    return;
  }

  const payload = {
    depreciationRate: Number(updated.depreciation),
    condition: updated.status,
  };

  this.photelApi.updateAssetOfRoom(code, payload).subscribe(
    () => {
      // ✅ Tính lại giá bồi thường
      updated.compensationPrice = updated.originalPrice - (updated.originalPrice * (Number(updated.depreciation) / 100));

      this.toastrService.success('✅ Cập nhật tài sản thành công!');
      event.confirm.resolve(updated);
    },
    err => {
      console.error('❌ Lỗi khi cập nhật tài sản:', err);
      this.toastrService.danger('❌ Cập nhật thất bại!');
      event.confirm.reject();
    }
  );
}

async onAssetEdit(event: any) {
  const updated = event.newData;
  const code = updated.assetOfRoomCode;

  if (!code) {
    this.toastrService.warning('Thiếu mã assetOfRoomCode!', 'Lỗi');
    event.confirm.reject();
    return;
  }

  const payload = {
    depreciationRate: Number(updated.depreciation) || 0,
    condition: updated.status || 'Đang sử dụng',
  };

  try {
    await this.photelApi.updateAssetOfRoom(code, payload).toPromise();
    this.toastrService.success('✅ Đã cập nhật tài sản!', 'Thành công');
    event.confirm.resolve(updated); // Cho table biết là update thành công
  } catch (err) {
    console.error('❌ Lỗi khi cập nhật tài sản:', err);
    this.toastrService.danger('Cập nhật thất bại!', 'Lỗi server');
    event.confirm.reject(); // Báo cho smart-table biết là không update được
  }
}


  onAssetAction(event: any) {
    if (event.action === 'view') {
      const images = event.data.image;
      if (Array.isArray(images) && images.length > 0) {
        this.openImageFromAsset(images, 0);
      } else {
        this.toastrService.warning('Không có ảnh để xem!', 'Thông báo');
      }
    }
  }
  onAssetRowSelect(event: any): void {
    this.selectedAsset = event?.data || null;
  }
  
  openImageFromAsset(images: string[], index: number): void {
    this.dialogService.open(ImageViewerDialogComponent, {
      context: {
        images,
        index,
      },
      closeOnBackdropClick: true,
      hasScroll: false,
    });
  }
  viewAllAssetImages(): void {
    const selected = this.selectedAsset;
    const images = selected?.image || [];
  
    if (!images || images.length === 0) {
      this.toastrService.warning('Không có ảnh nào để hiển thị!', 'Thông báo');
      return;
    }
  
    this.dialogService.open(ImageViewerDialogComponent, {
      context: {
        images: images,
        index: 0,
      },
      closeOnBackdropClick: true,
      hasScroll: false,
    });
  }
  
  
  
}
