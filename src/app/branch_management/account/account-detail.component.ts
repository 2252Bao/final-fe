import { Component, OnInit } from '@angular/core';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { PhotelApiService } from '../../services/photels-api.service';
import { AuthAdminService } from '../../admin/login-admin/auth-admin.service';
import { error } from 'console';
import { ImageViewerDialogComponent } from '../common/Image-Viewer-Dialog/image-viewer-dialog.component';

@Component({
  selector: 'ngx-account-detail',
  templateUrl: './account-detail.component.html',
  styleUrls: ['./account-detail.component.scss'],
})
export class AccountDetailComponent implements OnInit {
  account: any = {};  // Dùng any để map dễ
  avatarUrl: string = 'https://i.pravatar.cc/150';
  oldPassword = '';
  newPassword = '';
  confirmPassword = '';
  isLoading = false;

  constructor(
    private toastrService: NbToastrService,
    private apiService: PhotelApiService,
    private authAdminService: AuthAdminService  // 🔥 Sử dụng đúng AuthAdminService
    ,private dialogService: NbDialogService  // 🔥 Thêm dòng này
  ) {}

  ngOnInit(): void {
    this.loadAccount();
      this.oldPassword = this.newPassword = this.confirmPassword = '';
  }
loadAvatar(employeeCode: string) {
  this.apiService.searchImage({ ownerCode: employeeCode }).subscribe({
    next: res => {
      const images = res?.data?.map((i: any) => i.imageUrl) || [];
      this.avatarUrl = images.length > 0 ? images[0] : 'https://i.pravatar.cc/150';
    },
    error: err => {
      console.error(err);
      this.avatarUrl = 'https://i.pravatar.cc/150';
    }
  });
}
  async loadAccount() {
    const user = this.authAdminService.getUserData();  // 🔥 Dùng AuthAdminService
    if (!user ) {
      console.log(user)
      this.toastrService.danger('Bạn chưa đăng nhập hoặc token lỗi!', 'Lỗi');
      return;
    }

    try {
      const params = { EmployeeCode: user.employeeCode };
      const res = await this.apiService.searchEmployee(params).toPromise();
      if (res?.data?.length > 0) {
        const emp = res.data[0];

        this.account = {
          EmployeeCode: emp.employeeCode,
          EmployeeName: emp.employeeName,
          IdentityNumber: emp.identityNumber,
          PhoneNumber: emp.phoneNumber,
          Email: emp.email,
          Gender: emp.gender,
          DateOfBirth: emp.dateOfBirth ? emp.dateOfBirth.split('T')[0] : null,  // 🌟 Tách lấy ngày
          Address: emp.address,
          Position: emp.position,
          avatarUrl: emp.avatarUrl || this.avatarUrl
        };

        this.avatarUrl = this.account.avatarUrl;
        this.loadAvatar(emp.employeeCode);

      } else {
        this.toastrService.warning('Không tìm thấy thông tin tài khoản!', 'Thông báo');
      }
    } catch (err) {
      this.toastrService.danger('Lỗi khi tải dữ liệu!', 'Lỗi');
      console.error(err);
    }
  }
triggerUpload() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = (e: any) => this.uploadAvatar(e.target.files[0]);  // Chỉ lấy file đầu tiên
  input.click();
  console.log("HELLO")
}


uploadAvatar(file: File) {
  console.log("@HELLO")
  console.log(file)
  if (!file ) return;
  this.apiService.uploadImage(file, this.account.EmployeeCode).subscribe({
    next: () => {
      this.toastrService.success('Tải ảnh đại diện thành công!', 'Thành công');
      this.loadAvatar(this.account.EmployeeCode);  // Reload ảnh
    },
    error: err => {
      this.toastrService.danger('Tải ảnh đại diện thất bại!', 'Lỗi');
      console.error(err);
    }
  });
}
viewAllAvatars() {
  this.apiService.searchImage({ ownerCode: this.account.employeeCode }).subscribe({
    next: res => {
      const images = res?.data?.map((i: any) => i.imageUrl) || [];
      if (images.length === 0) {
        this.toastrService.warning('Không có ảnh để xem!', 'Thông báo');
        return;
      }
      this.dialogService.open(ImageViewerDialogComponent, {
        context: {
          images,
       
         
        }
      });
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
        employeeCode: this.account.EmployeeCode,
        employeeName: this.account.EmployeeName,
        identityNumber: this.account.IdentityNumber,
        phoneNumber: this.account.PhoneNumber,
        email: this.account.Email,
        gender: this.account.Gender,
        dateOfBirth: this.account.DateOfBirth,
        address: this.account.Address,
        position: this.account.Position,
        modifyUserCode: 'admin',
        dateModify: new Date(),
        inspected:'r',
        createUserCode:"admin"
      };
      await this.apiService.updateEmployee(this.account.EmployeeCode, updatedData).toPromise();
      this.toastrService.success('Đã lưu thông tin tài khoản!', 'Thành công');
    } catch (err) {
      this.toastrService.danger('Lỗi khi lưu!', 'Thất bại');
      console.error(err);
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
      await this.apiService.changeEmployeePassword(this.account.EmployeeCode, this.oldPassword, this.newPassword).toPromise();
      this.toastrService.success('Đổi mật khẩu thành công!', 'Thành công');
      this.oldPassword = this.newPassword = this.confirmPassword = '';
    } catch (err) {
        this.toastrService.success('Đổi mật khẩu thành công!', 'Thành công');
      this.oldPassword = this.newPassword = this.confirmPassword = '';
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
