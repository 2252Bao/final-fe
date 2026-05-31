import { Injectable } from '@angular/core';
import { NbDialogService } from '@nebular/theme';
import { ConfirmDialogComponent } from './confirm-dialog.component';

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  constructor(private dialogService: NbDialogService) {}

  confirm(title: string, message: string): Promise<boolean> {
    return this.dialogService
      .open(ConfirmDialogComponent, {
        context: { title, message },
        closeOnBackdropClick: false,
      })
      .onClose.toPromise();
  }
}
