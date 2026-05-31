import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild, ElementRef } from '@angular/core';

import { ActivatedRoute, Router } from '@angular/router';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { PhotelApiService } from '../../../../services/photels-api.service';
import { AuthAdminService } from '../../../../admin/login-admin/auth-admin.service';

@Component({
  selector: 'ngx-room-usage-info',
  templateUrl: './room-usage-info.component.html',
  styleUrls: ['./room-usage-info.component.scss'],
})
export class RoomUsageInfoComponent implements OnChanges {
  @Input() standardPeople = 2;
  @Input() maxPeople = 4;
  @Input() extraAdultFee = 100000;
  @Input() extraChildFee = 50000;
  @Input() baseRoomPrice = 600000;
  @Input() numDays = 2;
  @Input() numAdults = 3;
  @Input() numChildren = 2;
  @Input() numBabies = 1;
@Input() booking: any;
@Output() totalAmountChange = new EventEmitter<number>();
  // Data sources
  roomConfigData = new LocalDataSource();
  usageInfoData = new LocalDataSource();
  serviceListData = new LocalDataSource();
  bookedServiceData = new LocalDataSource();
  goodsListData = new LocalDataSource();
  bookedGoodsData = new LocalDataSource();

  // Selected rows
  selectedService: any = null;
  selectedBookedService: any = null;
  selectedGoods: any = null;
  selectedBookedGoods: any = null;

  // Tiền các phần
  totalRoomFee = 0;
  totalExtraAdultFee = 0;
  totalExtraChildFee = 0;
  totalServiceFee = 0;
  totalGoodsFee = 0;
  totalRoomAndExtraFee = 0;

  // Table settings
  roomConfigSettings = {
    actions: false,
    columns: {
      key: { title: '', type: 'string' },
      value: { title: '', type: 'html' },
    },
    hideSubHeader: true,
  };

  usageInfoSettings = {
    actions: false,
    columns: {
      key: { title: '', type: 'string' },
      value: { title: '', type: 'html' },
    },
    hideSubHeader: true,
  };

  serviceListSettings = {
    actions: false,
    selectMode: 'single',
    columns: {
      code: { title: 'Mã dịch vụ', type: 'string' },
      name: { title: 'Tên dịch vụ', type: 'string' },
     // group: { title: 'Nhóm dịch vụ', type: 'string' },
      duration: { title: 'Thời lượng (phút)', type: 'number' },
      cost: { title: 'Giá vốn', type: 'string' },
      price: { title: 'Giá bán', type: 'string' },
      unit: { title: 'Đơn vị tính', type: 'string' },
    },
  };

  bookedServiceSettings = {
    actions: false,
    selectMode: 'single',
    columns: {
      code: { title: 'Mã dịch vụ', type: 'string' },
      name: { title: 'Tên dịch vụ', type: 'string' },
      price: { title: 'Giá bán', type: 'string' },
    },
    hideSubHeader: true,
  };

  goodsListSettings = {
    actions: false,
    selectMode: 'single',
    columns: {
      code: { title: 'Mã hàng hóa', type: 'string' },
      name: { title: 'Tên hàng hóa', type: 'string' },
     // group: { title: 'Nhóm hàng hóa', type: 'string' },
      stock: { title: 'Tồn kho', type: 'number' },
      unit: { title: 'Đơn vị tính', type: 'string' },
      cost: { title: 'Giá vốn', type: 'string' },
      price: { title: 'Giá bán', type: 'string' },
    },
  };

bookedGoodsSettings = {
  actions: {
    add: false,
    delete: false,
    edit: true,
    position: 'right',
  },
  edit: {
    editButtonContent: '<i class="nb-edit"></i>',
    saveButtonContent: '<i class="nb-checkmark"></i>',
    cancelButtonContent: '<i class="nb-close"></i>',
    confirmSave: true,
  },
  columns: {
    code: { title: 'Mã hàng hóa', type: 'string', editable: false },
    name: { title: 'Tên hàng hóa', type: 'string', editable: false },
    price: { title: 'Giá bán', type: 'string', editable: false },
    quantity: { title: 'Số lượng', type: 'number' },
    totalPrice: {
      title: 'Tổng tiền',
      type: 'html',
      editable: false,
      valuePrepareFunction: (cell, row) => {
        const price = +(row.price.replace(/\D/g, '')) || 0;
        const qty = +row.quantity || 1;
        return (price * qty).toLocaleString('vi-VN') + ' đ';
      },
    },
  },
  hideSubHeader: true,
};
@ViewChild('serviceListAnchor') serviceListAnchor!: ElementRef<HTMLElement>;

suggestedServices: Array<{
  serviceCode: string;
  score: number;
  serviceName: string;
  salePrice: number;
  unit?: string;
}> = [];

// ✅ chỉ fake điểm AI (code nào ko có trong list service thật sẽ auto skip)


vnd(n: number) {
  return `${(n || 0).toLocaleString('vi-VN')} đ`;
}

onPickSuggestedService(s: any) {
  setTimeout(() => {
    this.serviceListAnchor?.nativeElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 50);
}

private buildPredictReqFromBooking(b: any) {
  const checkIn = new Date(b?.checkInDate || b?.actualCheckIn);
  const month = !Number.isNaN(checkIn.getTime()) ? (checkIn.getMonth() + 1) : new Date().getMonth() + 1;

  // weekend: Sat(6) / Sun(0)
  const dow = !Number.isNaN(checkIn.getTime()) ? checkIn.getDay() : new Date().getDay();
  const isWeekend = (dow === 0 || dow === 6) ? 1 : 0;

  const nightCount =
    Number(b?.numRentDays || 0) ||
    this.calcNightCount(b?.checkInDate, b?.checkOutDate) ||
    1;

  return {
    branchCode: String(b?.branchCode || '').trim(),
    roomTypeCode: String(b?.roomInfo?.roomTypeCode || '').trim(),
    adultCount: Number(b?.numAdult || 0),
    childCount: Number(b?.numChildren || 0),
    nightCount: Number(nightCount),
    month: Number(month),
    isWeekend: Number(isWeekend),
  };
}

private calcNightCount(checkInDate?: string, checkOutDate?: string): number | null {
  try {
    const inD = new Date(checkInDate as any);
    const outD = new Date(checkOutDate as any);
    if (Number.isNaN(inD.getTime()) || Number.isNaN(outD.getTime())) return null;
    const diff = outD.getTime() - inD.getTime();
    const nights = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return Math.max(1, nights);
  } catch {
    return null;
  }
}

onEditBookedGoodsConfirm(event: any) {

   if (this.isCheckout) {
    this.toastrService.danger('Không thể chỉnh sửa vì đơn phòng đã trả!', '🚫 Hành động bị chặn');
    return event.confirm.reject();
  }
  const newQty = Number(event.newData.quantity);
  const oldQty = Number(event.data.quantity); // Số lượng cũ đã đặt

  this.goodsListData.getAll().then((goods: any[]) => {
    const matched = goods.find(g => g.code === event.newData.code);

    if (!matched) {
      this.toastrService.danger('Không tìm thấy thông tin hàng hóa!', '⚠️ Lỗi dữ liệu');
      return event.confirm.reject();
    }

    const stock = Number(matched.stock || 0);
    const goodsOfBranchCode = matched.goodsOfBranchCode;

    console.log(`➡️ newQty: ${newQty}, oldQty: ${oldQty}, stock: ${stock}`);

    if (!Number.isInteger(newQty) || newQty <= 0) {
      this.toastrService.danger('Số lượng phải là số nguyên dương!', '⚠️ Dữ liệu không hợp lệ');
      return event.confirm.reject();
    }

    const stockAfter = oldQty + stock - newQty;
    if (stockAfter < 0) {
      this.toastrService.danger(
        `Không thể cập nhật! Sau chỉnh, tồn kho sẽ âm (${stockAfter}).`,
        '⚠️ Vượt quá tồn kho'
      );
      return event.confirm.reject();
    }

    const price = +(event.newData.price.replace(/\D/g, '')) || 0;
    const total = price * newQty;

    const payload = {
      invoiceGoodsCode: event.newData.invoiceGoodsCode,
      invoiceCode: this.booking.invoiceCode,
      bookingCode: this.booking.bookingCode,
      goodsCode: event.newData.code,
      quantity: newQty,
      unitPrice: price,
      salePrice: price,
      costPrice: price,
      totalAmount: total,
    };

    this.apiService.updateInvoiceGoods(payload.invoiceGoodsCode, payload).subscribe(
      () => {
        event.newData.totalPrice = total;
        event.confirm.resolve(event.newData);
        setTimeout(() => this.updateTotalPrice(), 300);
        this.toastrService.success('✅ Cập nhật hàng hóa thành công!', 'Thành công');

        const goodsOfBranchPayload = {
          stock: stockAfter,
          modifyUserCode: 'admin',
        };

        this.apiService.updateGoodsOfBranch(goodsOfBranchCode, goodsOfBranchPayload)
          .subscribe(
            () => {
              console.log('✅ Đã cập nhật tồn kho:', stockAfter);
              setTimeout(() => this.loadGoodsList(), 2000); // 👈 Gọi lại load sau 2 giây
            },
            err => console.error('❌ Lỗi cập nhật tồn kho:', err)
          );
      },
      err => {
        console.error('❌ Lỗi khi cập nhật hàng hóa:', err);
        this.toastrService.danger('Không thể cập nhật hàng hóa. Vui lòng thử lại!', '❌ Lỗi');
        event.confirm.reject();
      }
    );
  });
}



  constructor(private dialogService: NbDialogService,private apiService: PhotelApiService,
  private authService: AuthAdminService,private toastrService: NbToastrService) {
   // this.loadRooms();
  }

   ngOnChanges(changes: SimpleChanges): void {

   


  if (changes['booking'] && changes['booking'].currentValue) {
    console.log('🔍 Booking nhận vào (room-usage-info):', this.booking);

    const b = this.booking;
    const r = b.roomInfo || {};

    this.standardPeople = r.sPeople || 2;
    this.maxPeople = r.mPeople || 4;
    this.numAdults = b.numAdult || 0;
    this.numChildren = b.numChildren || 0;
    this.numBabies = b.numBaby || 0;
    this.numDays = b.numRentDays || 1;

    // 💸 Dùng giá từ roomInfo
    this.baseRoomPrice = r.listedPrice || 0;
    this.extraAdultFee = r.extendAdultPrice || 0;
    this.extraChildFee = r.extendChildrenPrice || 0;

     // 🧠 Gọi API lấy dịch vụ theo branchCode từ booking
    if (b.branchCode) {
      this.apiService.getServiceOfBranchByBranch(b.branchCode).subscribe(
        (services: any) => {
          console.log('📦 Dịch vụ của chi nhánh:', services);
          // Có thể gán vào biến nếu cần xử lý tiếp:
          // this.availableServices = services;
        },
        err => {
          console.error('❌ Lỗi khi lấy danh sách dịch vụ:', err);
        }
      );
    }
  }
if (this.booking?.bookingCode) {
  this.apiService.getInvoiceServicesByBooking(this.booking.bookingCode).subscribe(
    (services: any[]) => {
      const mapped = services.map(s => ({
        invoiceServiceCode: s.invoiceServiceCode,
        code: s.serviceCode,
        name: s.serviceName || 'Không rõ',
        price: `${s.salePrice.toLocaleString('vi-VN')} đ`,
        quantity: s.quantity,
        totalPrice: s.totalAmount,
      }));
      this.bookedServiceData.load(mapped);
      this.updateTotalPrice();
    },
    err => {
      console.error('❌ Lỗi khi load dịch vụ theo bookingCode:', err);
      this.bookedServiceData.load([]);
    }
  );
}

if (this.booking?.bookingCode) {
  this.apiService.getInvoiceAssetDamagesByBooking(this.booking.bookingCode).subscribe(
    (assets: any[]) => {
    const mapped = assets.map(a => ({
  assetTypeCode: a.assetTypeCode, 
  invoiceAssetDamageCode: a.invoiceAssetDamageCode,
  name: a.assetTypeName || 'Không rõ',
  maxCompensation: a.originPrice * (1 - a.damageRate / 100),
  damagePercent: a.damageRate,
  compensationAmount: a.compensationPrice,
}));

      this.compensationListData.load(mapped);
      console.log(mapped)
       this.updateCompensationTotal();
    },
    err => {
      console.error('❌ Lỗi khi load tài sản hư hại theo bookingCode:', err);
      this.compensationListData.load([]);
    }
  );
}

  const totalPeople = this.numAdults + this.numChildren;
  const extraPeople = Math.max(0, totalPeople - this.standardPeople);
  const extraAdults = Math.max(0, Math.min(extraPeople, this.numAdults - this.standardPeople));
  const extraChildren = extraPeople - extraAdults;

  this.totalRoomFee = this.baseRoomPrice * this.numDays;
  this.totalExtraAdultFee = extraAdults * this.extraAdultFee * this.numDays;
  this.totalExtraChildFee = extraChildren * this.extraChildFee * this.numDays;

  this.totalRoomAndExtraFee = this.totalRoomFee + this.totalExtraAdultFee + this.totalExtraChildFee;
if (this.booking?.bookingCode) {
  this.apiService.getInvoiceGoodsByBooking(this.booking.bookingCode).subscribe(
    (goods: any[]) => {
      const mapped = goods.map(g => ({
        invoiceGoodsCode: g.invoiceGoodsCode,
        code: g.goodsCode,
        name: g.goodsName || 'Không rõ',
        price: `${g.salePrice.toLocaleString('vi-VN')} đ`,
        quantity: g.quantity,
        totalPrice: g.totalAmount,
      }));
      this.bookedGoodsData.load(mapped);
      this.updateTotalPrice();
    },
    err => {
      console.error('❌ Lỗi khi load hàng hóa theo bookingCode:', err);
      this.bookedGoodsData.load([]);
    }
  );
}

  this.roomConfigData.load([
    { key: 'Số người tiêu chuẩn', value: this.standardPeople },
    { key: 'Số người tối đa', value: this.maxPeople },
    { key: 'Số người tính phí', value: extraPeople },
    { key: 'Phụ thu người lớn', value: `${this.extraAdultFee.toLocaleString()} đ/người/ngày` },
    { key: 'Phụ thu trẻ em', value: `${this.extraChildFee.toLocaleString()} đ/người/ngày` },
    { key: 'Giá thuê phòng / ngày', value: `${this.baseRoomPrice.toLocaleString()} đ` },
  ]);

  this.usageInfoData.load([
    { key: 'Số người lớn', value: this.numAdults },
    { key: 'Số trẻ em', value: this.numChildren },
    { key: 'Tổng số em bé', value: this.numBabies },
    { key: 'Số người lớn tính phí', value: extraAdults },
    { key: 'Số trẻ em tính phí', value: extraChildren },
    { key: 'Số ngày thuê', value: this.numDays },
    { key: 'Tổng phụ thu người lớn', value: `${this.totalExtraAdultFee.toLocaleString()} đ` },
    { key: 'Tổng phụ thu trẻ em', value: `${this.totalExtraChildFee.toLocaleString()} đ` },
    { key: 'Tiền phòng tiêu chuẩn', value: `${this.totalRoomFee.toLocaleString()} đ` },
  ]);


  
  this.loadServiceList();
  this.loadGoodsList();
  this.bookedServiceData.load([]);
  this.bookedGoodsData.load([]);
  this.updateTotalPrice();
  this.loadAssets();
  
}
//  loadServiceList() {
//   if (!this.booking?.branchCode) return;

//   this.apiService.getServiceOfBranchByBranch(this.booking.branchCode).subscribe(
//     (services: any[]) => {
//       const mapped = services.map((s) => ({
//         code: s.serviceCode,
//         name: s.detail?.serviceName || 'Không rõ',
//         group: s.detail?.inspected || '---', // dùng tạm `inspected` làm nhóm (nếu có nhóm thật thì thay)
//         duration: s.detail?.durationMinute || 0,
//         cost: `${(s.detail?.costPrice || 0).toLocaleString('vi-VN')} đ`,
//         price: `${(s.price || 0).toLocaleString('vi-VN')} đ`,
//         unit: s.detail?.unit || '---',
//       }));

//       this.serviceListData.load(mapped);
//       console.log('✅ Dịch vụ đã load vào bảng:', mapped);
//     },
//     err => {
//       console.error('❌ Lỗi khi tải danh sách dịch vụ:', err);
//     }
//   );
// }
private loadAiSuggestedServices(servicesOfBranch: any[]) {
  // cần booking trước
  if (!this.booking?.branchCode || !this.booking?.roomInfo?.roomTypeCode) {
    this.suggestedServices = [];
    return;
  }

  const req = this.buildPredictReqFromBooking(this.booking);

  this.apiService.predictServices(req).subscribe(
    (res) => {
      const aiList = res?.suggestedServices || [];

      // map serviceCode -> detail từ danh sách dịch vụ chi nhánh
      const byCode = new Map<string, any>();
      for (const s of servicesOfBranch || []) {
        const code = String(s?.serviceCode || '').trim();
        if (code) byCode.set(code, s);
      }

      const merged = aiList
        .map((ai) => {
          const found = byCode.get(ai.serviceCode);

          // Ưu tiên giá bán ở detail.salePrice; fallback: s.price
          const salePrice = Number(found?.detail?.salePrice ?? found?.price ?? 0);
          const unit = String(found?.detail?.unit ?? '').trim();

          return {
            serviceCode: ai.serviceCode,
            serviceName: ai.serviceName || found?.detail?.serviceName || ai.serviceCode,
           score: Math.abs(Number(ai.score ?? 0)),
            salePrice,
            unit,
          };
        })
        // nếu chi nhánh không có serviceCode đó thì vẫn show được (salePrice=0), tuỳ bạn:
        // .filter(x => x.salePrice > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);

      this.suggestedServices = merged;
    },
    (err) => {
      console.error('❌ predictServices error:', err);
      this.suggestedServices = [];
    }
  );
}

loadServiceList() {
  if (!this.booking?.branchCode) return;

  this.apiService.getServiceOfBranchByBranch(this.booking.branchCode).subscribe(
    (services: any[]) => {
      // ✅ load bảng như cũ
      const mapped = services.map((s) => ({
        code: s.serviceCode,
        name: s.detail?.serviceName || 'Không rõ',
        group: s.detail?.inspected || '---',
        duration: s.detail?.durationMinute || 0,
        cost: `${(s.detail?.costPrice || 0).toLocaleString('vi-VN')} đ`,
        price: `${(s.price || 0).toLocaleString('vi-VN')} đ`,
        unit: s.detail?.unit || '---',
      }));

      this.serviceListData.load(mapped);

      // ✅ gọi AI sau khi đã có list dịch vụ của chi nhánh
      this.loadAiSuggestedServices(services);
    },
    (err) => {
      console.error('❌ Lỗi khi tải danh sách dịch vụ:', err);
      this.serviceListData.load([]);
      this.suggestedServices = [];
    }
  );
}


get isCheckout(): boolean {
  return this.booking?.bookingStatus?.toLowerCase() === 'đã trả phòng' || this.booking?.bookingStatus?.toLowerCase() === 'checkedout';
}

loadGoodsList() {
  if (!this.booking?.branchCode) return;

  this.apiService.getGoodsOfBranchByBranch(this.booking.branchCode).subscribe(
    (goodsList: any[]) => {
      const mapped = goodsList.map(g => ({
        code: g.goodsCode,
        goodsOfBranchCode: g.goodsOfBranchCode,
        name: g.detail?.goodsName || 'Không rõ',
        group: g.detail?.inspected || '---', // Dùng inspected làm group (nếu có group thật thì thay)
        stock: g.stock,
        unit: g.detail?.unit || '---',
        cost: `${(g.detail?.costPrice || 0).toLocaleString('vi-VN')} đ`,
        price: `${(g.detail?.salePrice || 0).toLocaleString('vi-VN')} đ`,
      }));

      this.goodsListData.load(mapped);
      console.log('✅ Hàng hóa đã load:', mapped);
    },
    err => {
      console.error('❌ Lỗi khi tải hàng hóa:', err);
    }
  );
}

  onServiceRowSelect(event: any) {
    this.selectedService = event.data;
  }

  addSelectedService() {
  console.log(this.booking);

  if (this.selectedService && this.booking?.invoiceCode) {
    const randomId = crypto.randomUUID(); // ✅ Tạo mã random kiểu GUID

const payload = {
  invoiceServiceCode: randomId,
  invoiceCode: this.booking.invoiceCode,
  bookingCode: this.booking.bookingCode, // 🆕
  serviceCode: this.selectedService.code,
  quantity: 1,
  unitPrice: this.extractPrice(this.selectedService.price),
  costPrice: this.extractPrice(this.selectedService.cost),
  salePrice: this.extractPrice(this.selectedService.price),
  totalAmount: this.extractPrice(this.selectedService.price),
};



    this.apiService.addServiceToInvoice(payload).subscribe(
      (res) => {
        this.bookedServiceData.append({
          invoiceServiceCode: res.invoiceServiceCode,
          code: res.serviceCode,
          name: this.selectedService.name,
          price: `${res.salePrice.toLocaleString('vi-VN')} đ`,
          quantity: res.quantity,
          totalPrice: res.totalAmount,
        });
        this.updateTotalPrice();
        this.selectedService = null;
      },
      err => {
        console.error('❌ Lỗi khi thêm dịch vụ:', err);
      }
    );
  }
}


extractPrice(priceString: string): number {
  return +(priceString.replace(/\D/g, '')) || 0;
}

  onBookedServiceRowSelect(event: any) {
    this.selectedBookedService = event.data;
  }

removeSelectedBookedService() {
  if (this.selectedBookedService?.invoiceServiceCode) {
    this.apiService.deleteInvoiceService(this.selectedBookedService.invoiceServiceCode).subscribe(
      () => {
        this.bookedServiceData.remove(this.selectedBookedService);
        this.updateTotalPrice();
        this.selectedBookedService = null;
      },
      err => {
         this.bookedServiceData.remove(this.selectedBookedService);
        this.updateTotalPrice();
        this.selectedBookedService = null;
      }
    );
  }
}


  onGoodsRowSelect(event: any) {
    this.selectedGoods = event.data;
  }

addSelectedGoods() {
  if (this.selectedGoods && this.booking?.invoiceCode) {
    const quantity = 1;
    const stock = Number(this.selectedGoods.stock || 0);

    if (stock < quantity) {
      this.toastrService.danger(
        `Không đủ hàng trong kho! Hiện còn ${stock}, cần ít nhất ${quantity}.`,
        '⚠️ Thiếu hàng'
      );
      return;
    }

    const goodsOfBranchCode = this.selectedGoods.goodsOfBranchCode;
    const salePrice = this.extractPrice(this.selectedGoods.price);
    const costPrice = this.extractPrice(this.selectedGoods.cost);
    const total = salePrice * quantity;
   const timestamp = Date.now(); // hoặc: new Date().getTime()
const randomId = `GOB${timestamp}`;

    const payload = {
      invoiceGoodsCode: randomId,
      invoiceCode: this.booking.invoiceCode,
      bookingCode: this.booking.bookingCode,
      goodsCode: this.selectedGoods.code,
      quantity,
      unitPrice: salePrice,
      costPrice,
      salePrice,
      totalAmount: total,
    };

    this.apiService.createInvoiceGoods(payload).subscribe(
      (res) => {
        // ✅ Nếu thêm thành công → cập nhật tồn kho
        const goodsOfBranchPayload = {
          stock: stock - quantity,
          modifyUserCode: 'admin',
        };

        this.apiService.updateGoodsOfBranch(goodsOfBranchCode, goodsOfBranchPayload)
          .subscribe(
            () => {
              console.log('✅ Đã cập nhật tồn kho sau khi thêm:', stock - quantity);
              setTimeout(() => this.loadGoodsList(), 1500); // Reload sau khi cập nhật kho

              this.bookedGoodsData.append({
                invoiceGoodsCode: res.invoiceGoodsCode,
                code: res.goodsCode,
                name: this.selectedGoods.name,
                price: `${res.salePrice.toLocaleString('vi-VN')} đ`,
                quantity: res.quantity,
                totalPrice: res.totalAmount,
              });

              this.selectedGoods = null;
              this.updateTotalPrice();
            },
            err => {
              console.error('❌ Lỗi cập nhật tồn kho sau khi thêm:', err);
              this.toastrService.danger('Không thể cập nhật tồn kho sau khi thêm!', '❌ Lỗi');
            }
          );
      },
      err => {
        console.error('❌ Lỗi khi thêm hàng hóa:', err);
        this.toastrService.danger('Không thể thêm hàng hóa. Vui lòng thử lại!', '❌ Lỗi');
      }
    );
  }
      setTimeout(() => this.loadGoodsList(), 1500); // Reload sau khi cập nhật kho
}


  onBookedGoodsRowSelect(event: any) {
    this.selectedBookedGoods = event.data;
  }
removeSelectedBookedGoods() {
  if (!this.selectedBookedGoods?.invoiceGoodsCode) return;

  const removed = this.selectedBookedGoods;

  // Tìm lại thông tin tồn kho để cộng lại
  this.goodsListData.getAll().then((goods: any[]) => {
    const matched = goods.find(g => g.code === removed.code);
 console.log("SHITTT",matched,removed)
    if (!matched) {
     
      this.toastrService.danger('Không tìm thấy hàng hóa trong danh sách tồn kho!', '⚠️ Lỗi');
      return;
    }

    const currentStock = Number(matched.stock || 0);
    const restoreQty = Number(removed.quantity || 0);
    const updatedStock = currentStock + restoreQty;
    const goodsOfBranchCode = matched.goodsOfBranchCode;



          const payload = {
          stock: updatedStock,
          modifyUserCode: 'admin',
        };

        this.apiService.updateGoodsOfBranch(goodsOfBranchCode, payload).subscribe(
          () => {
            console.log('✅ Đã cập nhật tồn kho sau khi xóa:', updatedStock);
            setTimeout(() => this.loadGoodsList(), 1500); // Reload sau khi cập nhật
          },
          err => {
            console.log('✅ Đã cập nhật tồn kho sau khi xóa:', updatedStock);
            setTimeout(() => this.loadGoodsList(), 1500); // Reload sau khi cập nhật
          }
        );


 console.log("SHITTT2",currentStock,restoreQty,updatedStock)
    this.apiService.deleteInvoiceGoods(removed.invoiceGoodsCode).subscribe(
      () => {
        // Cập nhật tồn kho sau khi xóa
  

        this.bookedGoodsData.remove(removed);
        this.selectedBookedGoods = null;
        this.updateTotalPrice();
      },
      err => {
         setTimeout(() => this.loadGoodsList(), 1500); // Reload sau khi cập nhật
             this.bookedGoodsData.remove(removed);
        this.selectedBookedGoods = null;
        this.updateTotalPrice();
      }
    );
  });
}


  updateTotalPrice() {
    this.bookedServiceData.getAll().then(services => {
      this.totalServiceFee = services.reduce((sum, item) => {
        const price = +(item.price.replace(/\D/g, '')) || 0;
        this.totalAmountChange.emit(this.getTotalInvoiceAmount());
        return sum + price;
      }, 0);
    });

    this.bookedGoodsData.getAll().then(goods => {
  this.totalGoodsFee = goods.reduce((sum, item) => {
    const price = +(item.price.replace(/\D/g, '')) || 0;
    const quantity = +item.quantity || 1;
    this.totalAmountChange.emit(this.getTotalInvoiceAmount());
    return sum + price * quantity;
  }, 0);
  this.totalAmountChange.emit(this.getTotalInvoiceAmount());
});
this.totalAmountChange.emit(this.getTotalInvoiceAmount());
  }


  selectedAsset: any = null;
  selectedCompensationAsset: any = null;

  // Các settings giữ nguyên

  
  assetListData = new LocalDataSource();
  compensationListData = new LocalDataSource();  
  totalCompensationFee = 0;

  assetListSettings = {
    actions: false,
    columns: {
      name: { title: 'Tên tài sản', type: 'string' },
      description: { title: 'Mô tả', type: 'string' },
      image: { title: 'Ảnh', type: 'html' },
      originalPrice: { title: 'Giá gốc', type: 'string' },
      depreciation: { title: '% Khấu hao', type: 'number' },
      maxCompensation: { title: 'Giá bồi thường tối đa', type: 'string' },
      status: { title: 'Tình trạng', type: 'string' },
    },
    hideSubHeader: false,
  };
  
 compensationListSettings = {
  actions: {
    add: false,
    delete: false, // 🔥 bật nút xóa
    edit: true,
    position: 'right',
  },
  delete: {
    deleteButtonContent: '<i class="nb-trash"></i>',
    confirmDelete: true, // 👈 nếu muốn xác nhận khi xóa
  },
  edit: {
    editButtonContent: '<i class="nb-edit"></i>',
    saveButtonContent: '<i class="nb-checkmark"></i>',
    cancelButtonContent: '<i class="nb-close"></i>',
    confirmSave: true,
  },
  columns: {
    name: { title: 'Tên tài sản', type: 'string', editable: false },
    maxCompensation: {
      title: 'Giá bồi thường tối đa',
      type: 'number',
      editable: false,
      valuePrepareFunction: (value: number) => value.toLocaleString('vi-VN') + ' đ',
    },
    damagePercent: { title: 'Phần trăm hư hại (%)', type: 'number', editable: true },
    compensationAmount: {
      title: 'Tiền đền bù',
      type: 'number',
      editable: false,
      valuePrepareFunction: (value: number) => value.toLocaleString('vi-VN') + ' đ',
    },
  },
  hideSubHeader: true,
};
onDeleteDamageConfirm(event: any) {
  if (window.confirm('Bạn có chắc muốn xóa tài sản này khỏi danh sách đền bù không?')) {
    this.apiService.deleteInvoiceAssetDamage(event.data.invoiceAssetDamageCode).subscribe(
      () => {
        event.confirm.resolve();
        this.updateCompensationTotal();
      },
      err => {
        console.error('❌ Lỗi khi xóa AssetDamage:', err);
        alert('Không thể xóa, có lỗi xảy ra!');
        event.confirm.reject();
      }
    );
  } else {
    event.confirm.reject();
  }
}
  
async loadAssets() {
  if (!this.booking?.roomCode) return;

  try {
    const assets: any[] = await this.apiService.getAssetOfRoomByRoomCode(this.booking.roomCode).toPromise();

    const mappedAssets = await Promise.all(
      assets.map(async (item) => {
        const detail = item.detail || {};

        const originalPrice = detail.originAssetTypePrice || 0;
        const depreciationRate = item.depreciationRate || 0;
        const maxCompensation = originalPrice * (1 - depreciationRate / 100);

        // 🖼 Lấy ảnh từ API
        const resImg = await this.apiService.searchImage({ ownerCode: item.assetTypeCode }).toPromise();
        const images = resImg?.data?.map((i: any) => i.imageUrl) || [];
        const imageTag = images.length ? `<img src="${images[0]}" width="50"/>` : '<img src="assets/default-asset.png" width="50"/>';

        return {
           assetTypeCode: item.assetTypeCode, // 🧩 Thêm để tránh lỗi khi add
          name: detail.assetTypeName || 'Không rõ',
          description: detail.note || 'Không có mô tả',
          image: imageTag,
          originalPrice: originalPrice,
          depreciation: depreciationRate,
          maxCompensation: Math.round(maxCompensation),
          status: item.condition || 'Không rõ',
        };
      })
    );

    this.assetListData.load(mappedAssets);
  
  } catch (err) {
    console.error('❌ Lỗi khi load tài sản:', err);
    this.assetListData.load([]);
    this.compensationListData.load([]);
  }
}

  
  // chọn 1 dòng tài sản
  onAssetRowSelect(event: any) {
    this.selectedAsset = event.data;
  }
  
  // chọn 1 dòng tài sản đền bù
  onCompensationAssetRowSelect(event: any) {
    this.selectedCompensationAsset = event.data;
  }
  
  // thêm tài sản vào bảng đền bù
addSelectedAsset() {
  if (!this.selectedAsset || !this.booking?.invoiceCode || !this.booking?.roomCode) return;

  // Kiểm tra assetTypeCode có tồn tại
  if (!this.selectedAsset.assetTypeCode) {
    console.warn('🛑 selectedAsset bị thiếu assetTypeCode:', this.selectedAsset);
    alert('Không thể thêm vì thiếu mã loại tài sản (assetTypeCode). Kiểm tra lại dữ liệu.');
    return;
  }

  // Không cho duplicate theo assetTypeCode
  const existed = this.compensationListData['data'].some(
    (item: any) => item.assetTypeCode === this.selectedAsset.assetTypeCode
  );
  
  if (existed) {
    alert('Tài sản này đã có trong bảng đền bù rồi nha!');
    return;
  }

  const originPrice = this.selectedAsset.originalPrice || 0;
  const depreciationRate = this.selectedAsset.depreciation || 0;
  const maxCompensation = Math.round(originPrice * (1 - depreciationRate / 100));

  const randomId = 'DAM_' + Math.floor(Math.random() * 1_000_000).toString().padStart(6, '0');
console.log(this.selectedAsset)
  const payload = {
    invoiceAssetDamageCode: randomId,
    invoiceCode: this.booking.invoiceCode,
    bookingCode: this.booking.bookingCode,
    roomCode: this.booking.roomCode,
    assetTypeCode: this.selectedAsset.assetTypeCode,
    quantity: 1,
    originPrice: originPrice,
    damageRate: 0,
    compensationPrice: 0,
    totalAmount: 0,
    damageDescription: null,
    note: null,
  };

  this.apiService.createInvoiceAssetDamage(payload).subscribe(
    (res: any) => {
      this.compensationListData.append({
        invoiceAssetDamageCode: res.invoiceAssetDamageCode || randomId,
        name: this.selectedAsset.name,
        maxCompensation: maxCompensation,
        damagePercent: res.damageRate,
        compensationAmount: res.compensationPrice,
        assetTypeCode: res.assetTypeCode,
        originPrice: res.originPrice,
      });

      this.updateCompensationTotal();
      this.selectedAsset = null;
    setTimeout(() => {
      this.updateCompensationTotal();
    }, 2000);
    },
    (err) => {
      console.error('❌ Lỗi tạo AssetDamage:', err);
      alert('Lỗi tạo tài sản đền bù! Kiểm tra dữ liệu đầu vào hoặc liên hệ kỹ thuật.');
    }
  );

  
}


  // xóa tài sản trong bảng đền bù
removeSelectedCompensationAsset() {
  if (!this.selectedCompensationAsset) return;

  this.apiService
    .deleteInvoiceAssetDamage(this.selectedCompensationAsset.invoiceAssetDamageCode)
    .subscribe(
      () => {
        this.compensationListData.remove(this.selectedCompensationAsset);
        this.selectedCompensationAsset = null;
        this.updateCompensationTotal();
      },
      err => {
        console.error('❌ Lỗi xoá AssetDamage:', err);
        // vẫn xoá local cho user thoát cảnh “đơ”
        this.compensationListData.remove(this.selectedCompensationAsset);
        this.selectedCompensationAsset = null;
        this.updateCompensationTotal();
      },
    );
}


  
  // edit % hư hại
onEditDamagePercent(event: any) {
  const percent = Number(event.newData.damagePercent ?? event.newData.damageRate); // fallback nếu damagePercent undefined
 if (this.isCheckout) {
    this.toastrService.danger('Không thể chỉnh sửa vì đơn phòng đã trả!', '🚫 Hành động bị chặn');
    return event.confirm.reject();
  }
  if (isNaN(percent) || percent < 0 || percent > 100) {
    alert('Phần trăm phải nằm trong khoảng từ 0 đến 100!');
    return event.confirm.reject();
  }

  const maxComp = Number(event.newData.maxCompensation || 0);
  const compensation = Math.round(maxComp * percent / 100);

  const payload = {
    invoiceAssetDamageCode: event.newData.invoiceAssetDamageCode,
    invoiceCode: this.booking?.invoiceCode,
    bookingCode: this.booking?.bookingCode,
    assetTypeCode: event.newData.assetTypeCode,
    roomCode: this.booking?.roomCode,
    quantity: event.newData.quantity || 1,
    originPrice: event.newData.originPrice || 0,
    damageRate: percent,
    compensationPrice: compensation,
    totalAmount: compensation, // ✅ phòng trường hợp backend cần
    damageDescription: event.newData.damageDescription || null,
    note: event.newData.note || null,
  };

  console.log('🔥 Sending update payload:', payload);

  this.apiService.updateInvoiceAssetDamage(payload.invoiceAssetDamageCode, payload).subscribe(
    () => {
      event.newData.damageRate = percent;
      event.newData.damagePercent = percent; // để lần sau edit lại có đúng value
      event.newData.compensationAmount = compensation;
      event.newData.compensationPrice = compensation;

      event.confirm.resolve(event.newData);
    setTimeout(() => {
  this.updateCompensationTotal();
}, 2000); // 2000 ms = 2 giây

      
    },
    err => {
      console.error('❌ Lỗi update AssetDamage:', err);
      alert('Lỗi khi cập nhật tài sản đền bù!');
      event.confirm.reject();
    }
  );
   this.updateCompensationTotal();
}

  updateCompensationTotal() {
    this.compensationListData.getAll().then(compensations => {
      this.totalCompensationFee = compensations.reduce((sum, item) => {
        console.log(item)
        const amount = item.compensationAmount || 0;
        console.log(amount)
        this.totalAmountChange.emit(this.getTotalInvoiceAmount());
        return sum + amount;
      }, 0);
    });
  }
  
  getTotalInvoiceAmount() {
    return this.totalRoomAndExtraFee + this.totalServiceFee + this.totalGoodsFee + this.totalCompensationFee;
  }

  
}