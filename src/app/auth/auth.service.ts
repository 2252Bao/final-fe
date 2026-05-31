import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  getUserData(): any {
    const data = localStorage.getItem('user_data');
    return data ? JSON.parse(data) : null;
  }

  getUserRole(): string {
    const user = this.getUserData();
    return user?.roleCode || 'manager'; // RoleCode từ API hoặc mặc định 'manager'
  }



  login(userData: any): void {
    localStorage.setItem('user_data', JSON.stringify(userData));
  }



getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('access_token');
  }
  
}
