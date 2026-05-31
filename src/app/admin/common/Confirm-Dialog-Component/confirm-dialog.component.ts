import { Component, Input, OnInit } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-confirm-dialog',
  template: `
    <div class="dialog-container">
      <div class="icon-circle"><span class="icon">!</span></div>
      <h3 class="title">{{ title }}</h3>
      <p class="message">{{ message }}</p>

      <!-- ✅ Dùng div bọc để tránh lỗi *ngIf -->
      <div *ngIf="mode === 'lock'">
        <textarea
          [(ngModel)]="reason"
          placeholder="Nhập lý do"
          class="reason-input"
          rows="3"
        ></textarea>
      </div>

      <div class="actions">
        <button class="btn cancel" (click)="cancel()">Hủy</button>
        <button class="btn confirm" [disabled]="mode === 'lock' && !reason" (click)="confirm()">Xác nhận</button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-container {
      background-color: #fff;
      padding: 2rem 2.5rem;
      border-radius: 12px;
      width: 460px;
      max-width: 95vw;
      text-align: center;
      box-shadow: 0 10px 32px rgba(0, 0, 0, 0.2);
    }
    .icon-circle {
      width: 64px;
      height: 64px;
      background-color: #ffe066;
      border-radius: 50%;
      margin: 0 auto 1rem auto;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .icon {
      font-size: 30px;
      color: #d97706;
      font-weight: bold;
    }
    .title {
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }
    .message {
      font-size: 15px;
      color: #333;
      margin-bottom: 1.2rem;
    }
    .reason-input {
      width: 100%;
      padding: 0.6rem;
      border-radius: 6px;
      border: 1px solid #ccc;
      margin-bottom: 1.2rem;
      resize: vertical;
    }
    .actions {
      display: flex;
      justify-content: center;
      gap: 1.2rem;
    }
    .btn {
      border: none;
      border-radius: 8px;
      padding: 0.5rem 1.5rem;
      font-size: 14px;
      font-weight: 600;
      color: white;
      cursor: pointer;
      min-width: 100px;
    }
    .cancel {
      background-color: #e53935;
    }
    .confirm {
      background-color: #43a047;
    }
    .cancel:hover {
      background-color: #d32f2f;
    }
    .confirm:hover {
      background-color: #388e3c;
    }
  `],
})
export class ConfirmDialogComponent implements OnInit{
  @Input() title: string = 'Cảnh báo';
  @Input() message: string = 'Bạn có chắc chắn muốn thực hiện hành động này?';
  @Input() mode: 'lock' | 'unlock' | 'default' = 'default';

  reason: string = '';

  constructor(private ref: NbDialogRef<ConfirmDialogComponent>) {
    console.log(this.mode)
  }

  confirm() {
    if (this.mode === 'lock') {
      this.ref.close({ confirmed: true, reason: this.reason });
    } else {
      this.ref.close({ confirmed: true });
    }
  }

  cancel() {
    this.ref.close({ confirmed: false });
  }

  ngOnInit() {
    console.log('👉 MODE NHẬN VỀ:', this.mode);
  }
  
}