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
  this.bookingId = this.route.snapshot.paramMap.get('id') || '';
  if (!this.bookingId) return;

  this.apiService.searchBooking({ BookingCode: this.bookingId }).subscribe(
    res => {
      const booking = res?.data?.[0];
      if (!booking) return;
this.bookingData = booking;
console.log("EEEEEE",booking)

      this.invoiceCode = booking.invoiceCode;
      this.customerId = booking.customerCode;

const actualCheckIn = new Date(booking.actualCheckIn);
const actualCheckOut = new Date(booking.actualCheckOut);

// Kiểm tra nếu KHÔNG phải là "0001-01-01" thì mới hiển thị
if (actualCheckIn.getFullYear() !== 1) {
  this.actualCheckInTime = this.formatDateTime(actualCheckIn);
}

if (actualCheckOut.getFullYear() !== 1) {
  this.actualCheckOutTime = this.formatDateTime(actualCheckOut);
}


      this.fields = [
         { label: 'Mã đặt phòng', value: booking.bookingCode }, // <- Thêm dòng này nè
        { label: 'Mã khách hàng', value: booking.customerCode },
        
        { label: 'Chủ hóa đơn', value: booking.customerName },
        { label: 'Tên phòng', value: booking.roomInfo.roomName },
        { label: 'Ngày nhận phòng', value: this.formatDate(booking.checkInDate) },
        { label: 'Ngày trả phòng', value: this.formatDate(booking.checkOutDate) },
        { label: 'Tổng tiền', value: this.formatCurrency(booking.price) },
        { label: 'Trạng thái sử dụng', value: booking.bookingStatus }
      ];
    },
    err => {
      console.error('❌ Lỗi khi gọi API searchBooking:', err);
    }
  );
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
    this.router.navigate(['/branch/booking/booklist']);
  }

viewInvoice() {
  if (!this.invoiceCode) {
    this.toastrService.warning('Không tìm thấy mã hóa đơn!', '⚠️ Thông báo');
    return;
  }
  this.router.navigate(['/branch/invoice/invoicedetail', this.invoiceCode]);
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

}
