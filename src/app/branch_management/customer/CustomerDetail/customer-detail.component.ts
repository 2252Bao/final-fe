import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { ConfirmDialogComponent } from '../../common/Confirm-Dialog-Component/confirm-dialog.component';

@Component({
  selector: 'ngx-customer-detail',
  templateUrl: './customer-detail.component.html',
  styleUrls: ['./customer-detail.component.scss'],
})
export class CustomerDetailComponent implements OnInit {
  customer: any;
  bookingsData: any[] = [];   // Danh sách đặt phòng
  invoicesData: any[] = [];   // Danh sách hóa đơn

  constructor(
    private route: ActivatedRoute,
    private toastrService: NbToastrService,
    private dialogService: NbDialogService,
  ) {}

  ngOnInit(): void {
    const customerData = history.state.customer;
    if (!customerData) return;
    this.customer = customerData;

    // Fake dữ liệu đặt phòng
    this.bookingsData = Array.from({ length: 5 }, (_, i) => ({
      bookingCode: `BKG00${i + 1}`,
      invoiceCode: `INV00${i + 1}`,
      roomName: `Phòng ${i + 1}`,
      roomType: i % 2 === 0 ? 'Suite' : 'Standard',
      bookingPerson: i % 2 === 0 ? 'Nguyễn Văn A' : 'Trần Thị B',
      checkInTime: `2025-04-${10 + i}`,
      checkOutTime: `2025-04-${11 + i}`,
      bookingMethod: i % 2 === 0 ? 'Online' : 'Offline',
      totalAmount: 1000000 + i * 250000,
      approvalStatus: ['approved', 'pending', 'rejected'][i % 3],
      paymentStatus: i % 2 === 0 ? 'paid' : 'unpaid',
      usageStatus: ['Chưa sử dụng', 'Đang sử dụng', 'Đã sử dụng'][i % 3],
    }));

    // Fake dữ liệu hóa đơn
    this.invoicesData = Array.from({ length: 3 }, (_, i) => ({
      invoiceId: `INV00${i + 1}`,
      customerId: `KH00${i + 1}`,
      invoiceDate: `2025-04-${15 + i}`,
      roomCount: i + 1,
      totalAmount: 1000000 + i * 500000,
      paymentStatus: ['Chưa thanh toán', 'Đã thanh toán tiền phòng', 'Đã thanh toán toàn bộ'][i % 3],
      paymentMethod: ['Chuyển khoản', 'Thanh toán tại quầy', 'Thẻ tín dụng'][i % 3],
    }));
  }

  goBack() {
    window.history.back();
  }

  async onToggleStatus(customerId: string) {
    const customer = this.customer;
    if (!customer) return;

    const isLocking = customer.status === 'Hoạt động';

    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      context: {
        title: isLocking ? 'Chặn khách' : 'Bỏ chặn khách',
        message: isLocking
          ? `Bạn có chắc chắn muốn Chặn khách "${customer.name}"?`
          : `Bạn có chắc chắn muốn Bỏ chặn khách "${customer.name}"?`,
        mode: isLocking ? 'lock' : 'unlock',
      },
    });

    dialogRef.onClose.subscribe((result) => {
      if (!result?.confirmed) return;

      customer.status = isLocking ? 'Ngưng hoạt động' : 'Hoạt động';

      if (isLocking) {
        this.toastrService.warning(
          `Đã Chặn khách "${customer.name}".`,
          'Thành công'
        );
      } else {
        this.toastrService.success(
          `Đã Bỏ chặn khách "${customer.name}".`,
          'Thành công'
        );
      }
    });
  }

  async onCreateAccount(customer: any) {
    if (!customer || customer.accountStatus !== 'Chưa tạo tài khoản') return;

    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      context: {
        title: 'Tạo tài khoản',
        message: `Bạn có chắc chắn muốn tạo tài khoản cho khách hàng "${customer.name}"?`,
      },
    });

    dialogRef.onClose.subscribe((result) => {
      if (!result?.confirmed) return;

      customer.accountStatus = 'Chưa đổi';
      this.toastrService.success(
        `Tài khoản đã được tạo cho "${customer.name}".`,
        'Thành công'
      );
    });
  }
}
