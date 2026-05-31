import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // 👈 THÊM DÒNG NÀY

import { NbCardModule, NbIconModule, NbButtonModule, NbInputModule } from '@nebular/theme'; // 👈 nếu dùng nb-button, nb-input

import { ConfirmDialogComponent } from './confirm-dialog.component';

@NgModule({
  declarations: [ConfirmDialogComponent],
  imports: [
    CommonModule,     // ✅ cho *ngIf
    FormsModule,      // ✅ cho [(ngModel)]
    NbCardModule,
    NbIconModule,
    NbButtonModule,   // ✅ nếu dùng <button nbButton>
    NbInputModule,    // ✅ nếu dùng <input nbInput> hoặc <textarea>
  ],
})
export class ConfirmDialogModule {}
