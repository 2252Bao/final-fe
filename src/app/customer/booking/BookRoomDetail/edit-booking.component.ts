import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { LocalDataSource } from 'ng2-smart-table';
import { CheckTimeDialogComponent } from './CheckTimeDialog/check-time-dialog.component';
import { PhotelApiService } from '../../../services/photels-api.service';

@Component({
  selector: 'ngx-edit-booking',
  templateUrl: './edit-booking.component.html',
  styleUrls: ['./edit-booking.component.scss'],
})
export class EditBookingComponent implements OnInit {
  bookingId: string = '';
  invoiceCode: string = '';
  customerId: string = '';
  fields: { label: string; value: string; color?: string }[] = [];
bookingData: any = {};
  constructor(private route: ActivatedRoute, private toastrService: NbToastrService, private router: Router, private dialogService: NbDialogService,  private apiService: PhotelApiService) {}

ngOnInit(): void {
  this.loadTawkTo();

  this.bookingId = this.route.snapshot.paramMap.get('id') || '';
  if (!this.bookingId) return;

  this.apiService.searchBooking({ BookingCode: this.bookingId }).subscribe(
    res => {
      const booking = res?.data?.[0];
      if (!booking) return;

      this.bookingData = booking;
      console.log("📝 Booking Data:", booking);

      this.invoiceCode = booking.invoiceCode;
      this.customerId = booking.customerCode;

      // ✅ Đánh giá (load sẵn)
      this.ratingStars = booking.ratingStars || 0;
      this.ratingComment = booking.ratingComment || '';
console.log(this.ratingStars,"START")
      // ✅ Cập nhật trạng thái check-in / check-out
      const actualCheckIn = new Date(booking.actualCheckIn);
      const actualCheckOut = new Date(booking.actualCheckOut);

      if (actualCheckIn.getFullYear() !== 1) {
        this.actualCheckInTime = this.formatDateTime(actualCheckIn);
      }

      if (actualCheckOut.getFullYear() !== 1) {
        this.actualCheckOutTime = this.formatDateTime(actualCheckOut);
      }

      // ✅ Cập nhật giao diện hiển thị các trường
  this.fields = [
  { label: 'Mã đặt phòng', value: booking.bookingCode },
  { label: 'Mã khách hàng', value: booking.customerCode },
  { label: 'Chủ hóa đơn', value: booking.customerName },
  { label: 'Chi nhánh', value: booking.branchName || '' }, // ← Thêm dòng này
  { label: 'Tên phòng', value: booking.roomInfo?.roomName || '' },
  { label: 'Ngày nhận phòng', value: this.formatDate(booking.checkInDate) },
  { label: 'Ngày trả phòng', value: this.formatDate(booking.checkOutDate) },
  { label: 'Tổng tiền', value: this.formatCurrency(booking.price) },
  { label: 'Trạng thái sử dụng', value: booking.bookingStatus }
];

    },
    err => {
      console.error('❌ Lỗi khi gọi API searchBooking:', err);
      this.toastrService.danger('Không thể tải dữ liệu đặt phòng!', 'Lỗi');
    }
  );
}

viewBranch() {
  const branchCode = this.bookingData?.branchCode;
  if (!branchCode) {
    this.toastrService.warning('Không tìm thấy chi nhánh', '⚠️ Thiếu dữ liệu');
    return;
  }

  this.router.navigate(['/customer/branch-detail', branchCode]);
}

  onGuestListChange(newList: any[]) {
    this.bookingData.guestList = newList;
  }

  formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  }

  formatCurrency(val: number): string {
    return `${val.toLocaleString('vi-VN')} đ`;
  }

  getApprovalText(status: string): string {
    switch (status) {
      case 'approved': return 'Đã duyệt';
      case 'pending': return 'Chờ duyệt';
      case 'rejected': return 'Trả về';
      default: return status;
    }
  }

  getApprovalColor(status: string): string {
    switch (status) {
      case 'approved': return 'green';
      case 'pending': return 'yellow';
      case 'rejected': return 'red';
      default: return '';
    }
  }

  goBack() {
    this.router.navigate(['/branch/booking']);
  }
viewInvoice() {
  if (!this.invoiceCode) {
    this.toastrService.warning('Không tìm thấy mã hóa đơn!', '⚠️ Thông báo');
    return;
  }
  this.router.navigate(['/customer/invoice/invoicedetail', this.invoiceCode]);
}

  viewCustomer() {
    alert(`Xem khách hàng: ${this.customerId}`);
  }

openCheckInModal() {
  this.apiService.searchBooking({ BookingCode: this.bookingId }).subscribe(
    res => {
      const booking = res?.data?.[0];
      if (!booking) {
        this.toastrService.danger('Không tìm thấy thông tin đặt phòng', '❌ Lỗi');
        return;
      }

      this.bookingData = booking;
      const totalAdult = booking.numAdult || 0;
      const currentCheckIn = booking.checkInCount || 0;
      const remaining = totalAdult - currentCheckIn;

      if (remaining > 0) {
        this.toastrService.warning(
          `Còn thiếu ${remaining} người lớn chưa check-in!`,
          '⚠️ Cảnh báo'
        );
        return;
      }

      this.dialogService.open(CheckTimeDialogComponent)
        .onClose.subscribe(result => {
          if (result) {
            this.actualCheckInTime = this.formatDateTime(result);

            this.apiService.checkInBooking(this.bookingId, result).subscribe(
              res => {
                this.toastrService.success(res.message, '✅ Check-in thành công');
                this.bookingData.bookingStatus = 'Đang sử dụng';
                this.patchStatusField('Đang sử dụng'); // 👈 Cập nhật field luôn nếu có
              },
              err => {
                this.toastrService.danger('Không thể check-in', '❌ Lỗi');
                console.error(err);
              }
            );
          }
        });
    },
    err => {
      this.toastrService.danger('Không thể tải dữ liệu booking', '❌ Lỗi');
      console.error(err);
    }
  );
}

private patchStatusField(newStatus: string) {
  const idx = this.fields.findIndex(f => f.label === 'Trạng thái sử dụng');
  if (idx !== -1) {
    this.fields[idx].value = newStatus;
  } else {
    this.fields.push({ label: 'Trạng thái sử dụng', value: newStatus });
  }
}

  actualCheckInTime: string = '';
  actualCheckOutTime: string = '';
 openCheckOutModal() {
  this.dialogService.open(CheckTimeDialogComponent)
    .onClose.subscribe(result => {
      if (result) {
        this.actualCheckOutTime = this.formatDateTime(result);

        this.apiService.checkOutBooking(this.bookingId, result).subscribe(
          res => {
            this.toastrService.success(res.message, '✅ Check-out thành công');
            this.bookingData.bookingStatus = 'Đã trả phòng';
          },
          err => {
            this.toastrService.danger('Không thể check-out', '❌ Lỗi');
            console.error(err);
          }
        );
      }
    });
}

  
  // Format về dạng dd/MM/yyyy HH:mm
  formatDateTime(date: Date): string {
    const d = date;
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  }


  currentTotal = 0; // lưu tổng tiền hiện tại từ RoomUsageInfoComponent

onTotalAmountChange(amount: number) {
  this.currentTotal = amount;
  this.patchTotalField();

  // Gọi API cập nhật giá trị tổng tiền
  if (this.bookingId && this.currentTotal > 0) {
    const payload = {
      price: this.currentTotal,
      modifyUserCode: 'admin' // có thể lấy từ Auth nếu có
    };

    this.apiService.updateBooking(this.bookingId, payload).subscribe(
      () => {
        console.log('✅ Đã cập nhật Booking.Price:', this.currentTotal);
      },
      err => {
        console.error('❌ Lỗi khi cập nhật Booking.Price:', err);
      }
    );
  }
}

private patchTotalField() {
  const idx = this.fields.findIndex(f => f.label === 'Tổng tiền');
  if (idx !== -1) {
    this.fields[idx].value = this.formatCurrency(this.currentTotal);
  } else {
    this.fields.push({ label: 'Tổng tiền', value: this.formatCurrency(this.currentTotal) });
  }
}

loadTawkTo(): void {
  const widgetId = 'tawk-script';

  // 🔄 Gỡ script cũ nếu đã tồn tại
  const oldScript = document.getElementById(widgetId);
  if (oldScript) {
    oldScript.remove();
    delete (window as any).Tawk_API;
    delete (window as any).Tawk_LoadStart;
  }

  // 📅 Ghi nhận thời gian bắt đầu load
  (window as any).Tawk_LoadStart = new Date();
  (window as any).Tawk_API = (window as any).Tawk_API || {};

  const script = document.createElement('script');
  script.id = widgetId;
  script.async = true;
  script.src = 'https://embed.tawk.to/6778f72faf5bfec1dbe6715e/1igo8b4ni';
  script.charset = 'UTF-8';
  script.setAttribute('crossorigin', '*');

  script.onload = () => {
    console.log('✅ Tawk.to widget loaded');

    const pollInterval = setInterval(() => {
      const tawk = (window as any).Tawk_API;
      if (tawk?.sendMessage && typeof tawk.addTags === 'function') {
        clearInterval(pollInterval);

        const name = this.bookingData?.customerName || 'Ẩn danh';
        const email = this.bookingData?.customerEmail || 'unknown@photel.vn';
        const code = this.bookingId || 'N/A';

        try {
          // 🏷️ Gắn tag để dễ lọc phiên
          tawk.addTags(['Photel-Auto']);

          // 💬 Gửi tin nhắn auto
          tawk.sendMessage(`📌 KH: ${name} - 📧 ${email} - Mã đặt phòng: ${code}`);
          console.log('📨 Auto message sent');
        } catch (err) {
          console.error('❌ Gửi auto message thất bại:', err);
        }
      }
    }, 300); // Check widget mỗi 300ms
  };

  const firstScript = document.getElementsByTagName('script')[0];
  firstScript?.parentNode?.insertBefore(script, firstScript);
}


ratingStars: number = 0;
ratingComment: string = '';

submitRating() {
  if (!this.bookingId || !this.ratingStars) return;

  const payload = {
    ratingStars: this.ratingStars,
    ratingComment: this.ratingComment,
  };

  this.apiService.rateBooking(this.bookingId, payload).subscribe({
    next: () => {
      this.toastrService.success('Gửi đánh giá thành công!', '✅');
      this.bookingData.isRated = true;
      this.bookingData.ratingStars = this.ratingStars;
      this.bookingData.ratingComment = this.ratingComment;
    },
    error: err => {
      this.toastrService.danger('Không thể gửi đánh giá', '❌');
      console.error(err);
    }
  });
}


}
