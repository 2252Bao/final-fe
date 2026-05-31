import { Component } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { PhotelApiService } from '../../services/photels-api.service';
import { AuthAdminService } from './auth-admin.service';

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
    const res = await this.apiService.loginEmployee(this.email, this.password).toPromise();

    if (res && res.email) {  // 💥 Check res.email đúng với backend
      if (res.active) {
        // Lưu token hoặc user info (tuỳ backend có token không)
        this.authAdminService.login(JSON.stringify(res));  // Lưu luôn user data

        Swal.fire('Thành công', 'Đăng nhập thành công!', 'success');
console.log(res)
        // 🔥 Check position
        if (res.position === 'Quản trị hệ thống') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/branch/dashboard']);
        }
        
      } else {
        Swal.fire('Lỗi', 'Tài khoản đã bị khoá!', 'error');
      }
    } else {
      Swal.fire('Lỗi', 'Email hoặc mật khẩu không đúng!', 'error');
    }

  } catch (err) {
    Swal.fire('Lỗi', 'Đăng nhập thất bại: ' + (err.error?.message || err.message), 'error');
    console.error(err);
  } finally {
    this.isLoading = false;
  }
}

}
