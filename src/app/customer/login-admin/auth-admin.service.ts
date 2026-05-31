import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthAdminService {
  private readonly TOKEN_KEY = 'customer_token';

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  login(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  getUserData(): any {
    const data = localStorage.getItem(this.TOKEN_KEY);
    return data ? JSON.parse(data) : null;
  }

  setUserData(data: any): void {
    localStorage.setItem(this.TOKEN_KEY, JSON.stringify(data));
  }

  setBranchData(branch: { branchCode: string; branchName: string }): void {
    const userData = this.getUserData() || {};
    const newData = {
      ...userData,
      branchCode: branch.branchCode,
      branchName: branch.branchName,
    };
    this.setUserData(newData);
  }


  // ✅ Giải mã payload JWT (FE chỉ decode để lấy info, không verify chữ ký)
decodeToken(token?: string | null): any | null {
  const t = token ?? this.getToken();
  if (!t) return null;

  try {
    // ✅ CASE 1: token là JSON (như hiện tại)
    if (t.trim().startsWith('{')) {
      return JSON.parse(t);
    }

    // ✅ CASE 2: token là JWT (dự phòng sau này)
    const parts = t.split('.');
    if (parts.length < 2) return null;

    const payload = parts[1];
    const json = this.base64UrlDecode(payload);
    return JSON.parse(json);
  } catch (e) {
    console.error('Decode token failed:', e);
    return null;
  }
}

// ✅ Hàm tiện để log ra console
logDecodedToken(): void {
  const token = this.getToken();
  console.log('✅ Raw token:', token);
  console.log('✅ Decoded payload:', this.decodeToken(token));
}

// ---- helper decode base64url ----
private base64UrlDecode(input: string): string {
  let base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) base64 += '=';
  const decoded = atob(base64);

  return decodeURIComponent(
    decoded
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
}


}
