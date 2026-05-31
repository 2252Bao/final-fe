import { Component, OnInit } from '@angular/core';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { PhotelApiService } from '../../services/photels-api.service';
import { AuthAdminService } from '../../admin/login-admin/auth-admin.service';
import { AuthAdminService as CustomerAuthService } from '../../customer/login-admin/auth-admin.service';
import { ImageViewerDialogComponent } from '../../branch_management/common/Image-Viewer-Dialog/image-viewer-dialog.component';

@Component({
  selector: 'ngx-account-detail',
  templateUrl: './account-detail.component.html',
  styleUrls: ['./account-detail.component.scss'],
})
export class AccountDetailComponent implements OnInit {
  account: any = {};
  avatarUrl: string = '';
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  isLoading = false;

  constructor(
    private toastrService: NbToastrService,
    private apiService: PhotelApiService,
    private authAdminService: AuthAdminService,
    private customerAuthService: CustomerAuthService,
    private dialogService: NbDialogService,
  ) {}

  ngOnInit(): void {
    this.loadAccount();
   // this.loadTawkTo();
    this.oldPassword = this.newPassword = this.confirmPassword = '';
  }

  async loadAccount() {
    const url = location.pathname;
    const isCustomer = url.includes('/customer');

    const user = isCustomer
      ? this.customerAuthService.getUserData()
      : this.authAdminService.getUserData();

    if (!user) {
      this.toastrService.danger('Bạn chưa đăng nhập hoặc token lỗi!', 'Lỗi');
      return;
    }

    try {
      if (isCustomer) {
        const res = await this.apiService.searchCustomer({ CustomerCode: user.customerCode }).toPromise();
        const customer = res?.data?.[0];

        if (customer) {
          this.account = {
            CustomerCode: customer.customerCode,
            CustomerName: customer.customerName,
            Email: customer.email,
            PhoneNumber: customer.phoneNumber,
            Gender: customer.gender,
            DateOfBirth: customer.dateOfBirth?.split('T')[0],
            Address: customer.address,
            AccountStatus: customer.accountStatus,
            avatarUrl: this.avatarUrl,
          };
        } else {
          this.toastrService.warning('Không tìm thấy khách hàng!', 'Thông báo');
        }
      } else {
        const res = await this.apiService.searchEmployee({ EmployeeCode: user.employeeCode }).toPromise();
        const emp = res?.data?.[0];

        if (emp) {
          this.account = {
            EmployeeCode: emp.employeeCode,
            EmployeeName: emp.employeeName,
            IdentityNumber: emp.identityNumber,
            PhoneNumber: emp.phoneNumber,
            Email: emp.email,
            Gender: emp.gender,
            DateOfBirth: emp.dateOfBirth?.split('T')[0],
            Address: emp.address,
            Position: emp.position,
            avatarUrl: emp.avatarUrl || this.avatarUrl,
          };
          this.loadAvatar(emp.employeeCode);
        } else {
          this.toastrService.warning('Không tìm thấy nhân viên!', 'Thông báo');
        }
      }

      this.loadAvatar(this.account.CustomerCode);
    } catch (err) {
      this.toastrService.danger('Lỗi khi tải dữ liệu!', 'Lỗi');
      console.error(err);
    }
  }

  loadAvatar(code: string) {
    this.apiService.searchImage({ ownerCode: code }).subscribe({
      next: res => {
        const images = res?.data?.map((i: any) => i.imageUrl) || [];
       
        this.avatarUrl = images[0] || '';
         console.log(this.avatarUrl)
      },
      error: err => {
        console.error(err);
        this.avatarUrl = '';
      }
    });
  }
loadTawkTo(): void {
  const widgetId = 'tawk-script';

  // ❌ Gỡ script cũ nếu có
  const oldScript = document.getElementById(widgetId);
  if (oldScript) oldScript.remove();
  delete (window as any).Tawk_API;

  const Tawk_LoadStart = new Date();
  const tawkGlobal = window as any;
  tawkGlobal.Tawk_API = tawkGlobal.Tawk_API || {};
  tawkGlobal.Tawk_LoadStart = Tawk_LoadStart;

  const script = document.createElement('script');
  script.id = widgetId;
  script.async = true;
  script.src = 'https://embed.tawk.to/6778f72faf5bfec1dbe6715e/1igo8b4ni';
  script.charset = 'UTF-8';
  script.setAttribute('crossorigin', '*');

  script.onload = () => {
    console.log('✅ Tawk script loaded');

    // Poll liên tục để đợi widget load hoàn toàn
    const pollInterval = setInterval(() => {
      const tawk = (window as any).Tawk_API;
      if (tawk?.sendMessage && typeof tawk?.addTags === 'function') {
        clearInterval(pollInterval);

    

        try {
          tawk.addTags(['Photel-Auto']);
       
          console.log('📨 Auto message sent to Tawk.to');
        } catch (err) {
          console.error('❌ Lỗi khi gửi message:', err);
        }
      }
    }, 300); // check mỗi 300ms
  };

  const firstScript = document.getElementsByTagName('script')[0];
  firstScript?.parentNode?.insertBefore(script, firstScript);
}
  triggerUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => this.uploadAvatar(e.target.files[0]);
    input.click();
  }

  uploadAvatar(file: File) {
    if (!file) return;
    const code = this.account?.EmployeeCode || this.account?.CustomerCode;
    this.apiService.uploadImage(file, code).subscribe({
      next: () => {
        this.toastrService.success('Tải ảnh đại diện thành công!', 'Thành công');
        this.loadAvatar(code);
      },
      error: err => {
        this.toastrService.danger('Tải ảnh đại diện thất bại!', 'Lỗi');
        console.error(err);
      }
    });
  }

  viewAllAvatars() {
    const code = this.account?.EmployeeCode || this.account?.CustomerCode;
    this.apiService.searchImage({ ownerCode: code }).subscribe({
      next: res => {
        const images = res?.data?.map((i: any) => i.imageUrl) || [];
        if (images.length === 0) {
          this.toastrService.warning('Không có ảnh để xem!', 'Thông báo');
          return;
        }
        this.dialogService.open(ImageViewerDialogComponent, { context: { images } });
      },
      error: err => {
        console.error(err);
        this.toastrService.danger('Lỗi khi tải ảnh!', 'Lỗi');
      }
    });
  }

async onSave() {
  try {
    this.isLoading = true;

    const updatedData = {
      customerCode: this.account.CustomerCode,
      customerName: this.account.CustomerName,
      identityNumber: this.account.IdentityNumber,
      phoneNumber: this.account.PhoneNumber,
      email: this.account.Email,
      gender: this.account.Gender,
      dateOfBirth: this.account.DateOfBirth,
      address: this.account.Address,
      modifyUserCode: 'admin',
      dateModify: new Date(),
      inspected: 'r',
      createUserCode: 'admin'
    };

    console.log('🔍 GỌI API VỚI:', this.account.CustomerCode, updatedData);

    await this.apiService.updateCustomer(this.account.CustomerCode, updatedData).toPromise();
    this.toastrService.success('Đã lưu thông tin tài khoản!', 'Thành công');
  } catch (err) {
    this.toastrService.danger('Lỗi khi lưu!', 'Thất bại');
    console.error('❌ Lỗi khi gọi updateCustomer:', err);
  } finally {
    this.isLoading = false;
  }
}


async onChangePassword() {
  if (!this.oldPassword || !this.newPassword || !this.confirmPassword) {
    this.toastrService.warning('Vui lòng nhập đầy đủ các trường!', 'Thiếu thông tin');
    return;
  }

  if (this.newPassword !== this.confirmPassword) {
    this.toastrService.danger('Mật khẩu mới và xác nhận không khớp!', 'Lỗi');
    return;
  }

  if (this.newPassword.length < 6) {
    this.toastrService.warning('Mật khẩu mới quá ngắn!', 'Mật khẩu yếu');
    return;
  }

  try {
    await this.apiService
      .changePassword(this.account.CustomerCode, this.oldPassword, this.newPassword)
      .toPromise();

    this.toastrService.success('Đổi mật khẩu thành công!', 'Thành công');
    this.oldPassword = this.newPassword = this.confirmPassword = '';
  } catch (err) {
    this.toastrService.danger('Đổi mật khẩu thất bại!', 'Thất bại');
    console.error(err);
  }
}

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => this.avatarUrl = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  goBack() {
    window.history.back();
  }
}
