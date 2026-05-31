import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'ngx-login',  // Chú ý selector app-login
  templateUrl: './login.component.html'
})
export class LoginComponent {
  email = '';
  password = '';

  constructor(private http: HttpClient, private router: Router, private route: ActivatedRoute) {}

  login() {
    this.http.post('/api/Employee/login', { email: this.email, password: this.password }).subscribe({
      next: (res: any) => {
        localStorage.setItem('access_token', res.Email);  // token giả
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/admin';
        this.router.navigateByUrl(returnUrl);
      },
      error: err => {
        alert('Đăng nhập thất bại: ' + (err.error || err.message));
      }
    });
  }
}
