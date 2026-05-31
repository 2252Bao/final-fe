import { Component, OnInit } from '@angular/core';
import { NbToastrService } from '@nebular/theme';
import { PhotelApiService, SystemSettings } from '../../services/photels-api.service';


@Component({
  selector: 'ngx-hotel-policy',
  templateUrl: './hotel-policy.component.html',
})
export class HotelPolicyComponent implements OnInit {
  policy: SystemSettings | null = null;
  isLoading = false;
  currentUserCode = 'admin'; // 📝 Replace this with actual user code from auth

  constructor(
    private toastrService: NbToastrService,
    private apiService: PhotelApiService
  ) {}

  ngOnInit(): void {
    this.loadSystemSettings();
  }

  loadSystemSettings() {
    this.isLoading = true;
    this.apiService.searchSystemSettings({ page: 1, pageSize: 1 }).subscribe(
      res => {
        this.isLoading = false;
        if (res?.data?.length > 0) {
          this.policy = res.data[0];
        } else {
          this.policy = {
            settingCode: '',
            settingName: 'Chính sách chung khách sạn',
            checkInStartHour: 14,
            checkOutDeadlineHour: 12,
            earlyCheckInHoursAsOneDay: 6,
            lateCheckOutHoursAsOneDay: 6,
            earlyCheckInFeePerHour: 0,
            lateCheckOutFeePerHour: 0,
            active: true,
            createUserCode: this.currentUserCode,
            modifyUserCode: this.currentUserCode,
            dateCreate: new Date().toISOString(),
            dateModify: new Date().toISOString(),
          };
        }
      },
      err => {
        this.isLoading = false;
        this.toastrService.danger('Lỗi tải chính sách!', 'Lỗi');
      }
    );
  }

  onSave() {
    if (!this.policy) return;

    // 📝 Đảm bảo cập nhật đủ trường
    this.policy.modifyUserCode = this.currentUserCode;
    this.policy.dateModify = new Date().toISOString();
    if (!this.policy.settingCode) {
      this.policy.createUserCode = this.currentUserCode;
      this.policy.dateCreate = new Date().toISOString();
    }

    if (this.policy.settingCode) {
      this.apiService.updateSystemSetting(this.policy.settingCode, this.policy).subscribe(
        () => this.toastrService.success('Đã lưu chính sách!', 'Thành công'),
        () => this.toastrService.danger('Lỗi lưu chính sách!', 'Lỗi')
      );
    } else {
      this.apiService.createSystemSetting(this.policy).subscribe(
        res => {
          this.policy!.settingCode = res.settingCode; // 📝 Cập nhật mã sau khi tạo
          this.toastrService.success('Đã tạo chính sách!', 'Thành công');
        },
        () => this.toastrService.danger('Lỗi tạo chính sách!', 'Lỗi')
      );
    }
  }

  goBack() {
    window.history.back();
  }
}
