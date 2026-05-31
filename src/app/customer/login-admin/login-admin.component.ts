import { Component } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { PhotelApiService } from '../../services/photels-api.service';
import { AuthAdminService } from './auth-admin.service'; // Vẫn xài AuthAdminService để lưu user

@Component({
  selector: 'ngx-login-admin',
  templateUrl: './login-admin.component.html',
  styleUrls: ['./login-admin.component.scss']
})
export class LoginAdminComponent {
  email = '';
  password = '';
  isLoading = false;

  constructor(
    private router: Router,
    private apiService: PhotelApiService,
    private authAdminService: AuthAdminService
  ) {}

  async login() {
    if (!this.email || !this.password) {
      Swal.fire('Lỗi', 'Vui lòng nhập email và mật khẩu!', 'warning');
      return;
    }

    this.isLoading = true;

    try {
      const payload = {
        email: this.email,
        password: this.password,
      };

      const res = await this.apiService.login(payload).toPromise();

      if (res && res.customerCode) {
        // Gán thẳng user data (vì backend không trả về JWT nữa)
        this.authAdminService.login(JSON.stringify(res));

        Swal.fire('Đăng nhập thành công', '', 'success');
        this.router.navigate(['/customer/booking/booklist']);
      } else {
        Swal.fire('Lỗi', 'Tài khoản không hợp lệ!', 'error');
      }

    } catch (err) {
      Swal.fire('Lỗi', err.error?.message || 'Đăng nhập thất bại', 'error');
      console.error(err);
    } finally {
      this.isLoading = false;
    }
  }
}
