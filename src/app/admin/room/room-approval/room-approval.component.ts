import { Component, ChangeDetectorRef } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { LocalDataSource } from 'ng2-smart-table';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { ConfirmDialogComponent } from '../../common/Confirm-Dialog-Component/confirm-dialog.component';

@Component({
  selector: 'ngx-room-approval',
  templateUrl: './room-approval.component.html',
  styleUrls: ['./room-approval.component.scss'],
})
export class RoomApprovalComponent {
  source: LocalDataSource = new LocalDataSource();
  selectedRow: any;

  constructor(
    private sanitizer: DomSanitizer,
    private dialogService: NbDialogService,
    private toastrService: NbToastrService,
    private cdr: ChangeDetectorRef,
  ) {
    const amenitiesList = [
      'Wifi', 'TV', 'Điều hòa', 'Máy sấy tóc', 'Bồn tắm', 'Ban công', 'Tủ lạnh',
      'Két sắt', 'Ghế sofa', 'Bàn làm việc', 'Máy pha cà phê', 'Bếp mini'
    ];

    const getRandomAmenities = (): string => {
      const shuffled = [...amenitiesList].sort(() => 0.5 - Math.random());
      const count = Math.floor(Math.random() * 4) + 2;
      return shuffled.slice(0, count).join('\n');
    };

    const data = Array.from({ length: 10 }).map((_, i) => ({
      requestCode: `REQ${i + 1001}`,
      branch: `Chi nhánh ${i + 1}`,
      roomName: `Phòng ${i + 1}`,
      roomType: `Hạng ${['A', 'B', 'C'][i % 3]}`,
      area: `Khu ${['Bắc', 'Trung', 'Nam'][i % 3]}`,
      size: 25 + i,
      standardCapacity: 2 + (i % 2),
      maxCapacity: 4 + (i % 3),
      quantity: 3 + i,
      reason: 'Thiếu phòng vào cuối tuần',
      rejectReason: '',
      amenities: getRandomAmenities(),
      approvalStatus: ['pending', 'approved', 'rejected'][i % 3],
    }));

    this.source.load(data);
  }

  settings = {
    actions: false,
    pager: { display: true, perPage: 10 },
    columns: {
      requestCode: { title: 'Mã phiếu tạo phòng', type: 'string' },
      branch: { title: 'Chi nhánh', type: 'string' },
      roomName: { title: 'Tên phòng', type: 'string' },
      roomType: { title: 'Tên hạng phòng', type: 'string' },
      area: { title: 'Khu vực', type: 'string' },
      size: { title: 'Diện tích (m²)', type: 'number' },
      standardCapacity: { title: 'Sức chứa tiêu chuẩn', type: 'number' },
      maxCapacity: { title: 'Sức chứa tối đa', type: 'number' },
      quantity: { title: 'Số lượng phòng', type: 'number' },
      reason: { title: 'Lý do thêm phòng', type: 'string' },
      rejectReason: { title: 'Lý do từ chối', type: 'string' },

      amenities: {
        title: 'Tiện ích',
        type: 'html',
        valuePrepareFunction: (value: string) =>
          this.sanitizer.bypassSecurityTrustHtml(
            `<div style="white-space: pre-line;">${value}</div>`
          ),
        sanitize: false,
      },

      approvalStatus: {
        title: 'Trạng thái duyệt',
        type: 'html',
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: [
              { value: 'approved', title: 'Đã duyệt' },
              { value: 'rejected', title: 'Từ chối' },
              { value: 'pending', title: 'Chờ duyệt' },
            ],
          },
        },
        valuePrepareFunction: (value: string) => {
          const map = {
            approved: { label: 'Đã duyệt', color: '#4caf50' },
            rejected: { label: 'Từ chối', color: '#f44336' },
            pending: { label: 'Chờ duyệt', color: '#9e9e9e' },
          };
          const { label, color } = map[value] || { label: value, color: '#000' };
          return this.sanitizer.bypassSecurityTrustHtml(
            `<div style="background:${color};color:white;padding:6px;border-radius:6px;text-align:center;">${label}</div>`
          );
        },
        sanitize: false,
      },
    },
  };

  onRowSelect(event: any) {
    setTimeout(() => {
      this.selectedRow = event.data;
      this.cdr.detectChanges();
    }, 100);
  }

  approveRequest() {
    if (!this.selectedRow) return;
    this.selectedRow.approvalStatus = 'approved';
    this.source.update(this.selectedRow, this.selectedRow);
    this.toastrService.success('Phiếu đã được duyệt', 'Thành công');

    setTimeout(() => {
      this.selectedRow = null;
      this.cdr.detectChanges();
    }, 100);
  }

  rejectRequest() {
    if (!this.selectedRow) return;

    const dialogRef = this.dialogService.open(ConfirmDialogComponent, {
      context: {
        title: 'Từ chối phiếu tạo phòng',
        message: `Bạn có chắc chắn muốn từ chối phiếu "${this.selectedRow.requestCode}"?`,
        mode: 'lock',
      },
    });

    dialogRef.onClose.subscribe((result) => {
      if (!result?.confirmed || !result.reason?.trim()) return;
      this.selectedRow.approvalStatus = 'rejected';
      this.selectedRow.rejectReason = result.reason;
      this.source.update(this.selectedRow, this.selectedRow);
      this.toastrService.warning(`Đã từ chối phiếu với lý do: ${result.reason}`, 'Đã từ chối');

      setTimeout(() => {
        this.selectedRow = null;
        this.cdr.detectChanges();
      }, 100);
    });
  }
}
