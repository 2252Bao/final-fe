import { Location } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { PhotelApiService } from '../../../services/photels-api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import html2pdf from 'html2pdf.js';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Swal from 'sweetalert2';
@Component({
  selector: 'ngx-invoice-detail',
  templateUrl: './invoice-detail.component.html',
  styleUrls: ['./invoice-detail.component.scss'],
})
export class InvoiceDetailComponent implements OnInit {
  invoiceCode: string = 'INV20250427';
  bookingRooms: any[] = [];

  bookingRoomSource = new LocalDataSource();
  bookedServiceData = new LocalDataSource();
  bookedGoodsData = new LocalDataSource();
  compensationListData = new LocalDataSource();
bookedServiceList: any[] = [];
bookedGoodsList: any[] = [];
compensationList: any[] = [];
  totalRoomFee = 0;
  totalServiceFee = 0;
  totalGoodsFee = 0;
  totalCompensationFee = 0;

  // Định mức
  standardAdults = 2;
  standardChildren = 1;
  extraAdultFeePerDay = 100000;
  extraChildFeePerDay = 50000;
  hasCheckout = false;
loadInvoiceDetail(invoiceCode: string) {
  this.api.getInvoiceDetail(invoiceCode).subscribe(
    res => {
      const { invoice, bookings = [], goods = [], services = [], assetDamages = [] ,branch =[]} = res;
this.bookedServiceList = services.map(s => ({
  bookingCode: s.bookingCode,
  name: s.serviceDetail?.serviceName || 'Không rõ',
  duration: s.serviceDetail?.durationMinute || 0,
  price: s.salePrice, // GIỮ LÀ NUMBER
}));
this.bookedGoodsList = goods.map(g => ({
  bookingCode: g.bookingCode,
  name: g.goodsDetail?.goodsName || 'Không rõ',
  stock: g.quantity,
  unit: g.goodsDetail?.unit || 'Cái',
  price: g.salePrice, // GIỮ LÀ NUMBER
}));
this.compensationList = assetDamages
  .filter(d => d.damageRate > 0)
  .map(d => {
    const depreciationRate = d.depreciationRate ?? 0;
    const depreciatedPrice = d.originPrice * (1 - depreciationRate / 100);

    return {
      bookingCode: d.bookingCode,
      name: d.assetTypeDetail?.assetTypeName || d.assetTypeCode,
      description: d.assetTypeDetail?.note || 'Hư hỏng tài sản',
      originalPrice: Math.round(depreciatedPrice), // GIỮ LÀ NUMBER
      damagePercent: d.damageRate,
      compensationAmount: d.totalAmount, // GIỮ LÀ NUMBER
    };
  });

      // 🧾 Gán thông tin hóa đơn
      this.invoiceOwner = invoice.customerName;
      this.invoiceBranch = branch.branchName;
      this.invoiceDate = invoice.invoiceDate;
      this.paymentStatus = invoice.paymentStatus;
      this.bookingDate = invoice.checkInDate;
      this.checkoutDate = invoice.checkOutDate;

      // 🛏️ Danh sách đặt phòng
this.bookingRooms = bookings.map(b => {
  const checkIn = new Date(b.checkInDate);
  const checkOut = new Date(b.checkOutDate);
  const stayDays = Math.max((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24), 1);

  const priceObj = b.roomPrice || {};
  const roomType = b.roomType || {};
  const baseFee = +priceObj.price || 0;
  const extendAdultFee = +priceObj.extendAdultPrice || 0;
  const extendChildFee = +priceObj.extendChildrenPrice || 0;
  const standardPeople = +roomType.sPeople || 2;

  const numAdults = +b.numAdult || 0;
  const numChildren = +b.numChildren || 0;
  const numBabies = +b.numBaby || 0;

  const totalGuests = numAdults + numChildren;
  const extraTotal = Math.max(totalGuests - standardPeople, 0);

  // 🎯 Ưu tiên tính phụ thu trẻ em trước
  const extraChildren = Math.min(extraTotal, numChildren);
  const extraAdults = Math.max(extraTotal - extraChildren, 0);

  // ✅ Hiển thị đơn giá phụ thu (chỉ show, không nhân số lượng)
  const extraAdultFeeTotal = extendAdultFee;
  const extraChildFeeTotal = extendChildFee;

  // ✅ Tính tiền sau phụ thu
  const finalRoomPricePerDay = baseFee + (extraAdults * extendAdultFee) + (extraChildren * extendChildFee);
  const finalTotalRoomAmount = finalRoomPricePerDay * stayDays;
const isInvalidDate = (val: any): boolean => {
  if (!val || val === "0001-01-01T00:00:00") return true;

  // Nếu là object Date nhưng là MinValue
  const date = new Date(val);
  return (
    date.getTime() <= new Date("0001-01-01T00:00:01").getTime() || // dưới hoặc bằng min datetime
    date.getFullYear() === 1
  );
};



const actualCheckIn = isInvalidDate(b.actualCheckIn)
  ? "Chưa check-in"
  : new Date(b.actualCheckIn).toLocaleString("vi-VN");

const actualCheckOut = isInvalidDate(b.actualCheckOut)
  ? "Chưa check-out"
  : new Date(b.actualCheckOut).toLocaleString("vi-VN");

  return {
    bookingCode: b.bookingCode,
    roomName: b.room?.roomName || b.roomCode,
    roomType: roomType.roomTypeName || 'Không rõ',
  realCheckin: actualCheckIn,

realCheckout: actualCheckOut,
    totalStayDays: stayDays,
    extraDays: Math.max(stayDays - 1, 0),
    baseRoomPrice: baseFee,
    standardPeople: standardPeople,
    maxPeople: roomType.mPeople || 2,
    numAdults,
    numChildren,
    numBabies,
    extraAdults,
    extraChildren,
    extraAdultFeeTotal,
    extraChildFeeTotal,
    finalRoomPricePerDay,
    finalTotalRoomAmount,
  };
});
const hasCheckedOut = this.bookingRooms.some(
  (room) => room.realCheckout !== "Chưa check-out"
);
console.log(hasCheckedOut,this.bookingRooms)
const allCheckedOut = this.bookingRooms.every(
  (room) => room.realCheckout !== "Chưa check-out"
);
this.hasCheckout = hasCheckedOut
if (!hasCheckedOut) {
  this.invoiceStatus = "Chưa sử dụng";
} else if (allCheckedOut) {
  this.invoiceStatus = "Đã sử dụng";
} else {
  this.invoiceStatus = "Đang sử dụng";
}

      this.bookingRoomSource.load(this.bookingRooms);
      this.totalRoomFee = this.bookingRooms.reduce((sum, r) => sum + r.finalTotalRoomAmount, 0);

      // 🧖 Dịch vụ đã dùng
      this.bookedServiceData.load(
        services.map(s => ({
          bookingCode: s.bookingCode,
          code: s.serviceCode,
          name: s.serviceDetail?.serviceName || 'Không rõ',
          group: '',
          duration: s.serviceDetail?.durationMinute || 0,
          unit: s.serviceDetail?.unit || 'Lượt',
          cost: `${s.costPrice.toLocaleString('vi-VN')} đ`,
          price: `${s.salePrice.toLocaleString('vi-VN')} đ`,
        }))
      );
      this.totalServiceFee = services.reduce((sum, s) => sum + s.totalAmount, 0);

      // 🧃 Hàng hóa đã dùng
      this.bookedGoodsData.load(
        goods.map(g => ({
          bookingCode: g.bookingCode,
          code: g.goodsCode,
          name: g.goodsDetail?.goodsName || 'Không rõ',
          group: '',
          stock: g.quantity,
          unit: g.goodsDetail?.unit || 'Cái',
          cost: `${g.costPrice.toLocaleString('vi-VN')} đ`,
          price: `${g.salePrice.toLocaleString('vi-VN')} đ`,
        }))
      );
      this.totalGoodsFee = goods.reduce((sum, g) => sum + g.totalAmount, 0);

      // 💥 Tài sản đền bù
this.compensationListData.load(
  assetDamages
    .filter(d => d.damageRate > 0) // ⚠️ Ẩn mấy cái không hư hại
    .map(d => {
      const depreciationRate = d.depreciationRate ?? 0;
      const depreciatedPrice = d.originPrice * (1 - depreciationRate / 100);

      return {
        bookingCode: d.bookingCode,
        name: d.assetTypeDetail?.assetTypeName || d.assetTypeCode,
        description: d.assetTypeDetail?.note || 'Hư hỏng tài sản',
        image: '<img src="assets/broken.png" width="50"/>',
        originalPrice: `${depreciatedPrice.toLocaleString('vi-VN')} đ`,
        depreciation: depreciationRate,
        maxCompensation: `${d.compensationPrice.toLocaleString('vi-VN')} đ`,
        damagePercent: d.damageRate,
        compensationAmount: d.totalAmount,
        status: 'Đã đền bù',
      };
    })
);
      this.totalCompensationFee = assetDamages.reduce((sum, d) => sum + d.totalAmount, 0);
      
    },
    err => {
      this.toastrService.danger('Không thể tải chi tiết hóa đơn!', '❌ Lỗi');
      console.error('Lỗi khi gọi API getInvoiceDetail:', err);
    }
  );
  
}


id: string;
  ngOnInit(): void {

  const invoiceCode = this.route.snapshot.paramMap.get('id');

  if (!invoiceCode) {
    this.toastrService.warning('Không tìm thấy mã hóa đơn!', '⚠️ Thiếu thông tin');
    return;
  }

  this.id = invoiceCode;

  this.route.queryParams.subscribe(params => {
    const paymentStatus = params['paymentStatus'];

   if (paymentStatus === 'success') {
  this.toastrService.success('Thanh toán thành công 🎉', 'VNPay');

  // 👇 Gọi API cập nhật trạng thái với full invoice
  this.api.getInvoiceDetail(invoiceCode).subscribe({
    next: (res) => {
      const invoice = res.invoice;
      invoice.paymentStatus = 'Đã thanh toán'; // ✅ chỉnh lại trạng thái

      this.api.updateInvoice(invoiceCode, invoice).subscribe({
        next: () => {
          this.loadInvoiceDetail(invoiceCode); // Load lại sau khi update
        },
        error: () => {
          this.toastrService.danger('Cập nhật trạng thái thất bại!', 'Lỗi hệ thống');
        },
      });
    },
    error: () => {
      this.toastrService.danger('Không lấy được thông tin hóa đơn!', 'Lỗi hệ thống');
    },
  });
}
 else if (paymentStatus === 'fail') {
      this.toastrService.danger('Thanh toán thất bại 💔', 'VNPay');
    } else {
      // Không có paymentStatus, chỉ load dữ liệu
      this.loadInvoiceDetail(invoiceCode);
    }
  });

  console.log('Invoice Code:', invoiceCode);
    
    // this.bookingRooms = [
    //   {
    //     bookingCode: 'BK001',
    //     roomName: 'Phòng 101',
    //     roomType: 'Tiêu chuẩn',
    //     realCheckin: '2025-04-20 14:00',
    //     realCheckout: '2025-04-22 12:00',
    //     totalStayDays: 2,
    //     extraDays: 1,
    //     baseRoomPrice: 800000,
    //     numAdults: 3,
    //     numChildren: 2,
    //     numBabies: 1,
    //   },
    //   {
    //     bookingCode: 'BK002',
    //     roomName: 'Phòng 102',
    //     roomType: 'Cao cấp',
    //     realCheckin: '2025-04-22 15:00',
    //     realCheckout: '2025-04-24 11:00',
    //     totalStayDays: 2,
    //     extraDays: 0,
    //     baseRoomPrice: 1200000,
    //     numAdults: 2,
    //     numChildren: 0,
    //     numBabies: 0,
    //   },
    //   {
    //     bookingCode: 'BK003',
    //     roomName: 'Phòng 201',
    //     roomType: 'Suite',
    //     realCheckin: '2025-04-21 13:00',
    //     realCheckout: '2025-04-25 12:00',
    //     totalStayDays: 4,
    //     extraDays: 2,
    //     baseRoomPrice: 2000000,
    //     numAdults: 5,
    //     numChildren: 1,
    //     numBabies: 0,
    //   },
    // ];

    // this.bookingRoomSource.load(this.bookingRooms);
    // this.totalRoomFee = this.bookingRooms.reduce((sum, room) => sum + (room.finalTotalRoomAmount || 0), 0);

    // // Gán bookingCode cho dịch vụ, hàng hóa, tài sản
    // const services = [
    //   { bookingCode: 'BK001', code: 'DV001', name: 'Spa thư giãn', group: 'Spa', duration: 60, unit: 'Giờ', cost: '150,000 đ', price: '300,000 đ' },
    //   { bookingCode: 'BK002', code: 'DV002', name: 'Giặt ủi', group: 'Dịch vụ phòng', duration: 30, unit: 'Giờ', cost: '50,000 đ', price: '100,000 đ' },
    // ];
    // this.bookedServiceData.load(services);
    // this.totalServiceFee = 400000;

    // const goods = [
    //   { bookingCode: 'BK001', code: 'HH001', name: 'Nước suối', group: 'Thực phẩm', stock: 20, unit: 'Chai', cost: '5,000 đ', price: '10,000 đ' },
    //   { bookingCode: 'BK003', code: 'HH002', name: 'Snack', group: 'Ăn vặt', stock: 15, unit: 'Gói', cost: '8,000 đ', price: '15,000 đ' },
    // ];
    // this.bookedGoodsData.load(goods);
    // this.totalGoodsFee = 25000;

    // const assets = [
    //   {
    //     bookingCode: 'BK001',
    //     name: 'Máy lạnh LG',
    //     description: 'Máy lạnh inverter 1.5HP',
    //     image: '<img src="assets/ac.png" width="50"/>',
    //     originalPrice: '8,000,000 đ',
    //     depreciation: 30,
    //     maxCompensation: '5,600,000 đ',
    //     damagePercent: 50,
    //     compensationAmount: 2800000,
    //     status: 'Đang sử dụng',
    //   },
    // ];
    // this.compensationListData.load(assets);
    // this.totalCompensationFee = 2800000;
  }

  // bảng Danh sách phòng
  bookingRoomSettings = {
    actions: false,
    columns: {
      bookingCode: { 
        title: 'Mã đặt phòng', 
        type: 'html',
        valuePrepareFunction: (value: string) => {
          return `<a href="http://localhost:4200/branch/booking/editbooking/${value}" target="_blank" style="color: blue; text-decoration: underline;">${value}</a>`;
        },
      },
      roomName: { title: 'Tên phòng', type: 'string' },
      roomType: { title: 'Hạng phòng', type: 'string' },
      realCheckin: { title: 'Check-in thực tế', type: 'string' },
      realCheckout: { title: 'Check-out thực tế', type: 'string' },
      extraDays: { title: 'Số ngày tính thêm', type: 'number' },
      totalStayDays: { title: 'Tổng số ngày ở', type: 'number' },
      baseRoomPrice: { title: 'Giá phòng tiêu chuẩn', type: 'number' },
      standardPeople: { title: 'Số người ở tiêu chuẩn', type: 'number' },
      numAdults: { title: 'Số người lớn', type: 'number' },
      numChildren: { title: 'Số trẻ em', type: 'number' },
      numBabies: { title: 'Số em bé', type: 'number' },
      extraAdults: { title: 'Số người lớn tính phí thêm', type: 'number' },
      extraChildren: { title: 'Số trẻ em tính phí thêm', type: 'number' },
      extraAdultFeeTotal: { title: 'Bảng giá phụ thu người lớn', type: 'number' },
      extraChildFeeTotal: { title: 'Bảng giá phụ thu trẻ em', type: 'number' },
      finalRoomPricePerDay: { title: 'Giá phòng sau phụ thu (1 ngày)', type: 'number' },
      finalTotalRoomAmount: { title: 'Tổng giá phòng (sau phụ thu)', type: 'number' },
    },
    hideSubHeader: true,
  };

  // bảng Dịch vụ đã dùng
  bookedServiceSettings = {
    actions: false,
    columns: {
      bookingCode: {
        title: 'Mã đặt phòng',
        type: 'html',
        valuePrepareFunction: (value: string) => {
          return `<a href="http://localhost:4200/branch/booking/editbooking" target="_blank" style="color: blue; text-decoration: underline;">${value}</a>`;
        },
      },
      code: { title: 'Mã dịch vụ', type: 'string' },
      name: { title: 'Tên dịch vụ', type: 'string' },
   
      duration: { title: 'Thời lượng (phút)', type: 'number' },
      unit: { title: 'Đơn vị tính', type: 'string' },
   
      price: { title: 'Giá bán', type: 'string' },
    },
    hideSubHeader: false,
  };

  // bảng Hàng hóa đã dùng
  bookedGoodsSettings = {
    actions: false,
    columns: {
      bookingCode: {
        title: 'Mã đặt phòng',
        type: 'html',
        valuePrepareFunction: (value: string) => {
          return `<a href="http://localhost:4200/branch/booking/editbooking" target="_blank" style="color: blue; text-decoration: underline;">${value}</a>`;
        },
      },
      code: { title: 'Mã hàng hóa', type: 'string' },
      name: { title: 'Tên hàng hóa', type: 'string' },
   
      stock: { title: 'Số lượng', type: 'number' },
      unit: { title: 'Đơn vị tính', type: 'string' },
  
      price: { title: 'Giá bán', type: 'string' },
    },
    hideSubHeader: false,
  };

  // bảng Tài sản đền bù
  compensationSettings = {
    actions: false,
    columns: {
      bookingCode: {
        title: 'Mã đặt phòng',
        type: 'html',
        valuePrepareFunction: (value: string) => {
          return `<a href="http://localhost:4200/branch/booking/editbooking" target="_blank" style="color: blue; text-decoration: underline;">${value}</a>`;
        },
      },
      name: { title: 'Tên tài sản', type: 'string' },
      description: { title: 'Mô tả', type: 'string' },
      
      originalPrice: { title: 'Giá gốc', type: 'string' },
     
      damagePercent: { title: 'Phần trăm hư hại (%)', type: 'number' },
      compensationAmount: {
        title: 'Tiền đền bù',
        type: 'number',
        valuePrepareFunction: (value: number) => value.toLocaleString('vi-VN') + ' đ',
      },
    
    },
    hideSubHeader: false,
  };

  getTotalInvoiceAmount() {
    return this.totalRoomFee + this.totalServiceFee + this.totalGoodsFee + this.totalCompensationFee;
  }
invoiceBranch = ""
  invoiceOwner = 'Nguyễn Văn A';
  invoiceDate = '2025-04-27';
  invoiceStatus = 'Chưa thanh toán';
  bookingDate = '2025-04-20';
  checkoutDate = '2025-04-22';
  totalStayDays = 2;
  paymentStatus = 'Chưa thanh toán';
  constructor(private location: Location, private api: PhotelApiService,
      private toastrService: NbToastrService, private route: ActivatedRoute,  private dialogService: NbDialogService,
      ) {}
  goBack() {
    this.location.back();
  }
payInvoice() {
  const invoiceId = this.id;
  const amount = this.getTotalInvoiceAmount();

  Swal.fire({
    title: '🔔 Chọn phương thức thanh toán',
    text: 'Bạn muốn thanh toán bằng VNPay hay Tiền mặt thủ công?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: '💳 VNPay',
    cancelButtonText: '🏦 Tiền mặt',
    reverseButtons: true,
  }).then((result) => {
    if (result.isConfirmed) {
      // 👉 Nếu chọn VNPay
      this.api.createVNPayPayment(invoiceId, amount).subscribe({
        next: (res) => {
          if (res?.paymentUrl) {
            window.open(res.paymentUrl, '_blank');
          } else {
            this.toastrService.warning('Không lấy được link thanh toán.', '⚠️');
          }
        },
        error: (err: HttpErrorResponse) => {
          console.error('Lỗi gọi API VNPay:', err);
          this.toastrService.danger('Có lỗi xảy ra khi tạo link thanh toán.', '❌');
        },
      });
    } else if (result.dismiss === Swal.DismissReason.cancel) {
      // 👉 Nếu chọn Tiền mặt
      const currentUrl = window.location.href.split('?')[0];
      window.location.href = `${currentUrl}?paymentStatus=success`;
    }
  });
}


@ViewChild('invoiceContent', { static: false }) invoiceContent!: ElementRef;
showInvoice = false;

exportInvoice() {
  this.showInvoice = true;

  setTimeout(() => {
    const element = this.invoiceContent?.nativeElement;

    if (!element) {
      this.toastrService.danger('Không tìm thấy nội dung hóa đơn!', '❌ Lỗi');
      this.showInvoice = false;
      return;
    }

    html2canvas(element, {
      scale: 2, // tăng độ nét
      useCORS: true, // cho phép tải ảnh từ domain khác nếu có
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/jpeg', 1.0);

      const pageWidth = 160; // Chiều rộng khổ giấy hóa đơn (mm)
      const marginLeft = 2;
      const marginRight = 2;
      const marginTop = 2;
      const marginBottom = 2;

      const contentWidth = pageWidth - marginLeft - marginRight;
      const contentHeight = (canvas.height * contentWidth) / canvas.width;

      const pageHeight = contentHeight + marginTop + marginBottom;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pageWidth, pageHeight],
      });

      // Thêm ảnh vào PDF tại vị trí có margin
      pdf.addImage(imgData, 'JPEG', marginLeft, marginTop, contentWidth, contentHeight);

      // Lưu file
      pdf.save(`${this.invoiceCode}.pdf`);
      this.showInvoice = false;
    }).catch((err) => {
      console.error('❌ Lỗi export PDF:', err);
      this.toastrService.danger('Không thể xuất PDF!', 'Lỗi hệ thống');
      this.showInvoice = false;
    });

  }, 3000); // delay nhẹ để DOM vẽ xong
}

}
