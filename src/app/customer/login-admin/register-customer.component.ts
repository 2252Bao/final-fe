import { Component } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { PhotelApiService } from '../../services/photels-api.service';

@Component({
  selector: 'ngx-register-customer',
  templateUrl: './register-customer.component.html',
})
export class RegisterCustomerComponent {
  email = '';
  name = '';
  password = '';
  confirmPassword = '';
  verificationCode = '';
  showVerification = false;
  isLoading = false;

  constructor(private apiService: PhotelApiService, private router: Router) {}

  generateCustomerCode(): string {
    const timestamp = Date.now().toString().slice(-6);
    return `KH${timestamp}`;
  }

  async register() {
    if (!this.email || !this.name || !this.password || !this.confirmPassword) {
      return Swal.fire('Thiếu thông tin', 'Vui lòng điền đầy đủ!', 'warning');
    }

    if (this.password !== this.confirmPassword) {
      return Swal.fire('Sai xác nhận', 'Mật khẩu không khớp!', 'error');
    }

    this.isLoading = true;

    try {
      const now = new Date();
      const payload = {
        customerCode: this.generateCustomerCode(),
        customerName: this.name,
        email: this.email,
        password: this.password,
        phoneNumber: '',
        gender: 'O',
        dateOfBirth: now,
        address: '',
        nationality: 'Việt Nam',
        customerRank: 'Đồng',
        totalBooking: 0,
        totalInvoice: 0,
        totalSpent: 0,
        accountStatus: 'Chưa tạo tài khoản',
        changePassword: false,
        active: true,
        createUserCode: 'guest',
        modifyUserCode: 'guest',
        dateCreate: now,
        dateModify: now,
        note: '',
        reason: '',
        changeDetail: ''
      };

      await this.apiService.registerCustomer(payload).toPromise();

      Swal.fire('Đăng ký thành công!', 'Mã xác nhận đã gửi đến email. Nhập mã để hoàn tất.', 'info');
      this.showVerification = true;
    } catch (err) {
      Swal.fire('Lỗi', err.error?.message || 'Đăng ký thất bại', 'error');
    } finally {
      this.isLoading = false;
    }
  }

  async verify() {
    if (!this.verificationCode) {
      return Swal.fire('Thiếu mã', 'Vui lòng nhập mã xác thực từ email.', 'warning');
    }

    this.isLoading = true;

    try {
   await this.apiService.verifyRegistration(this.email, this.verificationCode).toPromise();

      Swal.fire('Xác thực thành công', 'Tài khoản đã được kích hoạt. Vui lòng đăng nhập.', 'success');
      this.router.navigate(['/auth/login-customer']);
    } catch (err) {
      Swal.fire('Lỗi xác thực', err.error?.message || 'Không thể xác thực mã.', 'error');
    } finally {
      this.isLoading = false;
    }
  }
}
