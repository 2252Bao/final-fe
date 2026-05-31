import { Component } from '@angular/core';
import { PhotelApiService } from '../../services/photels-api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-reset-password',
  templateUrl: './reset-password.component.html',
})
export class ResetPasswordComponent {
  email = '';
  code = '';
  newPassword = '';
  confirmPassword = '';
  step = 1;
  isLoading = false;

  constructor(private apiService: PhotelApiService) {}

  sendResetCode() {
    if (!this.email) {
      Swal.fire('Lỗi', 'Vui lòng nhập email.', 'warning');
      return;
    }

    this.isLoading = true;
    this.apiService.forgotEmployeePassword(this.email).subscribe({
      next: () => {
        this.step = 2;
        Swal.fire('Thành công', 'Nếu email tồn tại, mã xác nhận đã được gửi.', 'success');
      },
      error: (err) => {
        const msg = err.error?.message || err.message || '';
        if (msg.includes('khóa') || msg.includes('không tồn tại')) {
          Swal.fire('Lỗi', msg, 'error');
        } else {
          this.step = 2;
          Swal.fire('Thông báo', 'Nếu email tồn tại, mã xác nhận đã được gửi.', 'info');
        }
      },
      complete: () => this.isLoading = false
    });
  }

  resendCode() {
    if (!this.email) {
      Swal.fire('Lỗi', 'Không tìm thấy email để gửi lại mã.', 'warning');
      return;
    }

    this.isLoading = true;
    this.apiService.resendEmployeeResetCode(this.email).subscribe({
      next: () => {
        Swal.fire('Thành công', 'Mã xác nhận mới đã được gửi lại.', 'success');
      },
      error: (err) => {
        Swal.fire('Lỗi', err.error?.message || 'Không thể gửi lại mã.', 'error');
      },
      complete: () => this.isLoading = false
    });
  }

  confirmReset() {
    if (!this.code || !this.newPassword || !this.confirmPassword) {
      Swal.fire('Lỗi', 'Vui lòng nhập đầy đủ thông tin.', 'warning');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      Swal.fire('Lỗi', 'Mật khẩu nhập lại không khớp.', 'error');
      return;
    }

    this.isLoading = true;
    this.apiService.resetEmployeePassword(this.email, this.code, this.newPassword).subscribe({
      next: () => {
        Swal.fire('Thành công', 'Mật khẩu đã được cập nhật.', 'success');
        this.step = 3;
      },
      error: (err) => {
        Swal.fire('Lỗi', err.error?.message || 'Không thể cập nhật mật khẩu.', 'error');
      },
      complete: () => this.isLoading = false
    });
  }
}
