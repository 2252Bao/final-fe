import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthAdminService {

  getToken(): string | null {
    return localStorage.getItem('admin_token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  login(token: string): void {
    localStorage.setItem('admin_token', token);
  }

  logout(): void {
    localStorage.removeItem('admin_token');
  }

   getUserData(): any {
    const data = localStorage.getItem('admin_token');
    return data ? JSON.parse(data) : null;
  }
 setUserData(data: any): void {
    localStorage.setItem('admin_token', JSON.stringify(data));
  }
    setBranchData(branch: { branchCode: string, branchName: string }): void {
    const userData = this.getUserData() || {};
    const newData = { ...userData, branchCode: branch.branchCode, branchName: branch.branchName };
    this.setUserData(newData);
  }
}
