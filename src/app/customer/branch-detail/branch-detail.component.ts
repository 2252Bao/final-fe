import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbDialogService, NbToastrService } from '@nebular/theme';

import { Location } from '@angular/common';

import { GmapsComponent } from '../../components/maps/gmaps/gmaps.component';
import { PhotelApiService } from '../../services/photels-api.service';
import { AuthAdminService } from '../../admin/login-admin/auth-admin.service';
import { ConfirmDialogService } from '../../branch_management/common/Confirm-Dialog-Component/confirm-dialog.service';
import { ImageViewerDialogComponent } from '../../admin/common/Image-Viewer-Dialog/image-viewer-dialog.component';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'ngx-branch-detail',
  templateUrl: './branch-detail.component.html',
})
export class BranchDetailComponent implements OnInit {
  @ViewChild('fileInput', { static: false }) fileInputRef!: ElementRef<HTMLInputElement>;

  branch: any = {};
  images: string[] = [
    'https://pix8.agoda.net/hotelImages/198/1984611/1984611_17022514050051247963.jpg?ca=6&ce=1&s=1024x',
  ];
  currentIndex = 0;
  thumbStartIndex = 0;
  isLoading = false;
  hotelTypes = ['Standard', 'Deluxe', 'Suite', 'Luxury'];
  amenities = ['Bếp', 'Máy lạnh', 'Wifi', 'Tủ lạnh', 'Máy nước nóng'];
  amenityTableSource = new LocalDataSource();
  reviewTableSource = new LocalDataSource();

  constructor(
    private toastrService: NbToastrService,
    private confirmDialog: ConfirmDialogService,
    private location: Location,
    private dialogService: NbDialogService,
    private apiService: PhotelApiService,
    private authAdminService: AuthAdminService,
     private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
      const branchCodeFromRoute = this.route.snapshot.paramMap.get('id');
  if (!branchCodeFromRoute) {
    this.toastrService.warning('Không tìm thấy mã chi nhánh từ đường dẫn!', 'Thông báo');
    return;
  }
     this.loadBranch(branchCodeFromRoute);
  this.initAmenities();
  this.initReviews(branchCodeFromRoute);
  }
imageList: any[] = [];
  async loadBranch(branchCode: string) {
  this.isLoading = true;

  try {
    const res = await this.apiService.searchBranch({ BranchCode: branchCode }).toPromise();
    if (res?.data?.length > 0) {
      this.branch = res.data[0];

      this.apiService.searchImage({ ownerCode: branchCode }).subscribe({
        next: r => {
          this.imageList = r?.data || [];
          this.images = this.imageList.map((i: any) => i.imageUrl);
        },
        error: e => {
          console.error(e);
          this.images = ['https://i.pravatar.cc/300'];
          this.imageList = [];
        }
      });
    } else {
      this.toastrService.warning('Không tìm thấy chi nhánh!', 'Thông báo');
    }
  } catch (err) {
    console.error(err);
    this.toastrService.danger('Lỗi khi tải chi nhánh!', 'Lỗi');
  } finally {
    this.isLoading = false;
  }
}


  initAmenities() {
    this.amenityTableSettings.columns.name.editor.config.list = this.amenities.map(a => ({ value: a, title: a }));
    this.amenityTableSource.load([
      { stt: 1, name: 'Wifi', note: 'Miễn phí toàn khách sạn' },
      { stt: 2, name: 'Máy lạnh', note: 'Có điều khiển' },
    ]);
  }
initReviews(branchCode: string) {
  this.apiService.getRatingsByBranch(branchCode).subscribe({
    next: (reviews) => {
      const mapped = reviews.map((r: any, index: number) => ({
        id: index + 1,
        bookingCode: r.bookingCode,
        reviewer: r.customerName,
        date: new Date(r.checkOutDate).toLocaleDateString('vi-VN'),
        content: r.ratingComment,
        stars: r.ratingStars,
      }));
      this.reviewTableSource.load(mapped);
      this.calculateAverageRating(mapped);
    },
    error: (err) => {
      console.error('❌ Lỗi khi lấy đánh giá:', err);
      this.reviewTableSource.load([]);
    }
  });
}


  calculateAverageRating(reviews: any[]) {
    if (!reviews.length) {
      this.branch.rating = 0;
      return;
    }
    const total = reviews.reduce((sum, r) => sum + Number(r.stars), 0);
    this.branch.rating = parseFloat((total / reviews.length).toFixed(1));
  }

  goBack() {
    this.location.back();
  }

  openGoogleMapsDialog() {
    this.dialogService.open(GmapsComponent, { context: {} }).onClose.subscribe((res) => {
      if (res) {
        this.branch.address = res.address;
        this.branch.placeId = res.placeId || '';
       
        this.branch.latitude = res.latitude;
        this.branch.longitude = res.longitude;
      }
    });
  }

  openGoogleMapsSite() {
    if (this.branch.placeId) {
      window.open(`https://www.google.com/maps/place/?q=place_id:${this.branch.placeId}`, '_blank');
    } else if (this.branch.address) {
      const query = encodeURIComponent(this.branch.address);
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
    } else {
      this.toastrService.warning('Chưa có địa chỉ để mở Google Maps.', 'Thông báo');
    }
  }

onImageSelected(event: any) {
  const file: File = event.target.files[0];
  if (!file || !this.branch.branchCode) {
    this.toastrService.warning('Chưa có chi nhánh hoặc file không hợp lệ!');
    return;
  }
const branchCodeFromRoute = this.route.snapshot.paramMap.get('id');
  if (!branchCodeFromRoute) {
    this.toastrService.warning('Không tìm thấy mã chi nhánh từ đường dẫn!', 'Thông báo');
    return;
  }
  this.apiService.uploadImage(file, this.branch.branchCode).subscribe({
    next: () => {
      this.toastrService.success('Tải ảnh thành công!');
      // 🔥 Load lại danh sách ảnh sau khi upload
       this.loadBranch(branchCodeFromRoute);
    },
    error: e => { console.error(e); this.toastrService.danger('Lỗi upload ảnh!'); }
  });
}


removeImage(index: number) {
  const image = this.imageList[index];  // imageList chứa kết quả từ searchImage với cả imageCode và imageUrl
  if (!image || !image.imageCode) {
    this.toastrService.warning('Không tìm thấy mã ảnh để xóa!');
    return;
  }
 const branchCodeFromRoute = this.route.snapshot.paramMap.get('id');
  if (!branchCodeFromRoute) {
    this.toastrService.warning('Không tìm thấy mã chi nhánh từ đường dẫn!', 'Thông báo');
    return;
  }
  this.apiService.deleteImage(image.imageCode).subscribe({
    next: () => {
      this.toastrService.success('Xóa ảnh thành công!');
    this.loadBranch(branchCodeFromRoute);
    },
    error: err => {
      this.toastrService.success('Xóa ảnh thành công!');
       this.loadBranch(branchCodeFromRoute);
    }
  });
}



  selectImage(index: number) {
    this.currentIndex = index;
  }

  get visibleThumbnails() {
    return this.images.slice(this.thumbStartIndex, this.thumbStartIndex + 5);
  }

  nextThumbGroup() {
    if (this.currentIndex < this.images.length - 1) {
      this.currentIndex++;
      if (this.currentIndex >= this.thumbStartIndex + 5) this.thumbStartIndex++;
    }
  }

  prevThumbGroup() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      if (this.currentIndex < this.thumbStartIndex) this.thumbStartIndex--;
    }
  }

  openImage(index: number) {
    this.dialogService.open(ImageViewerDialogComponent, {
      context: { images: this.images, index },
      closeOnBackdropClick: true,
    });
  }

  amenityTableSettings = {
    actions: { add: true, edit: true, delete: true, position: 'right' },
    add: {
      confirmCreate: true,
      addButtonContent: '<i class="nb-plus"></i>',
      createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    edit: {
      confirmSave: true,
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    delete: {
      confirmDelete: true,
      deleteButtonContent: '<i class="nb-trash"></i>',
    },
    columns: {
      stt: { title: 'STT', type: 'number', editable: false },
      name: {
        title: 'Tên tiện nghi',
        type: 'html',
        editor: { type: 'list', config: { list: [] } },
      },
      note: { title: 'Ghi chú', type: 'string' },
    },
  };

  reviewTableSettings = {
    actions: { add: false, edit: false, delete: false },
    columns: {
      id: { title: 'ID', type: 'number' },
      bookingCode: { title: 'Mã đặt phòng', type: 'string' },
      reviewer: { title: 'Người đánh giá', type: 'string' },
      date: { title: 'Ngày đánh giá', type: 'string' },
      content: { title: 'Nội dung', type: 'string' },
      stars: { title: 'Số sao', type: 'number' },
    },
  };

  async onAmenityAdd(event: any) {
    const name = typeof event.newData.name === 'object' ? event.newData.name.value : event.newData.name;
    const current = this.amenityTableSource['data'] || [];
    if (!name || current.some(x => x.name === name)) {
      this.toastrService.warning('Tên tiện nghi không hợp lệ hoặc bị trùng', 'Lỗi');
      event.confirm.reject();
      return;
    }
    const ok = await this.confirmDialog.confirm('Xác nhận', `Thêm tiện nghi "${name}"?`);
    if (!ok) return;
    const updated = [...current, { stt: current.length + 1, name, note: event.newData.note }];
    this.amenityTableSource.load(updated);
    this.toastrService.success('Đã thêm!');
    event.confirm.resolve();
  }

  async onAmenityEdit(event: any) {
    const name = typeof event.newData.name === 'object' ? event.newData.name.value : event.newData.name;
    const current = this.amenityTableSource['data'] || [];
    if (current.some(x => x.name === name && x !== event.data)) {
      this.toastrService.warning('Tiện nghi đã tồn tại', 'Trùng tiện nghi');
      event.confirm.reject();
      return;
    }
    const ok = await this.confirmDialog.confirm('Xác nhận', `Sửa tiện nghi thành "${name}"?`);
    if (!ok) return;
    const updated = current.map(x => (x === event.data ? { ...event.newData, name } : x));
    updated.forEach((x, i) => (x.stt = i + 1));
    this.amenityTableSource.load(updated);
    this.toastrService.success('Đã cập nhật!');
    event.confirm.resolve();
  }

  async onAmenityDelete(event: any) {
    const ok = await this.confirmDialog.confirm('Xác nhận', `Xóa tiện nghi "${event.data.name}"?`);
    if (!ok) return;
    const filtered = this.amenityTableSource['data'].filter(x => x !== event.data);
    filtered.forEach((x, i) => (x.stt = i + 1));
    this.amenityTableSource.load(filtered);
    this.toastrService.success('Đã xóa!');
    event.confirm.resolve();
  }

  async saveBranch() {
  if (!this.branch.branchCode) {
    this.toastrService.warning('Không tìm thấy mã chi nhánh!', 'Thông báo');
    return;
  }

  try {
    this.isLoading = true;
    const updatedBranch = {
      branchCode: this.branch.branchCode,
      branchName: this.branch.branchName,
      hotelCode: this.branch.hotelCode,
      hotelType: this.branch.hotelType,
      phoneNumber: this.branch.phoneNumber,
      email: this.branch.email,
      address: this.branch.address,
      description: this.branch.description,
      locationUrl: this.branch.locationUrl || '',
      latitude: this.branch.latitude || 0,
      longitude: this.branch.longitude || 0,
      placeId: this.branch.placeId || '',
      active: this.branch.active ?? true,
      createUserCode: this.branch.createUserCode || 'admin',
      modifyUserCode: 'admin',
      dateCreate: this.branch.dateCreate || new Date(),
      dateModify: new Date(),
    };

    await this.apiService.updateBranch(this.branch.branchCode, updatedBranch).toPromise();
    this.toastrService.success('Đã lưu chi nhánh thành công!', 'Thành công');
  } catch (err) {
    console.error(err);
    this.toastrService.danger('Lỗi khi lưu chi nhánh!', 'Lỗi');
  } finally {
    this.isLoading = false;
  }
}

}
