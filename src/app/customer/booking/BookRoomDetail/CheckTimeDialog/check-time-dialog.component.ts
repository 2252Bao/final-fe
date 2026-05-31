import { Component } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-check-time-dialog',
  templateUrl: './check-time-dialog.component.html',
  styleUrls: ['./check-time-dialog.component.scss'],
})
export class CheckTimeDialogComponent {
  selectedDate: Date = new Date();
  selectedTime: string = '';

  constructor(protected ref: NbDialogRef<CheckTimeDialogComponent>) {}

  cancel() {
    this.ref.close();
  }

  confirm() {
    if (this.selectedDate && this.selectedTime) {
      const [hours, minutes] = this.selectedTime.split(':').map(x => +x);
      const finalDate = new Date(this.selectedDate);
      finalDate.setHours(hours);
      finalDate.setMinutes(minutes);
      this.ref.close(finalDate);
    } else {
      alert('Vui lòng chọn ngày và giờ.');
    }
  }
}
