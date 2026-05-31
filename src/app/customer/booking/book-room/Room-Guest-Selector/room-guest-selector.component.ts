import { Component, Input } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-room-guest-selector',
  templateUrl: './room-guest-selector.component.html',
  styleUrls: ['./room-guest-selector.component.scss'],
})
export class RoomGuestSelectorComponent {
  @Input() sPeople = 2;
  @Input() mPeople = 4;
  @Input() baby = 2;

  @Input() roomTypeName = '';
  @Input() listedPrice = 0;
  @Input() extendAdultPrice = 0;
  @Input() extendChildrenPrice = 0;

  adults = 1;
  children = 0;
  babies = 0;

  constructor(protected ref: NbDialogRef<RoomGuestSelectorComponent>) {}

  get totalGuests(): number {
    return this.adults + this.children;
  }

  get remainingGuests(): number {
    return this.mPeople - this.totalGuests;
  }

  get maxAdults(): number {
    return this.adults + this.remainingGuests; // để tăng dần nhưng không vượt mPeople
  }

  get maxChildren(): number {
    return this.children + this.remainingGuests;
  }

  get extraGuests(): number {
    return Math.max(0, this.totalGuests - this.sPeople);
  }

  get extraAdultFee(): number {
    const overAdults = Math.max(0, this.adults - this.sPeople);
    return this.extraGuests > 0 ? overAdults * this.extendAdultPrice : 0;
  }

  get extraChildFee(): number {
    const overChildren = Math.max(0, this.children - Math.max(0, this.sPeople - this.adults));
    return this.extraGuests > 0 ? overChildren * this.extendChildrenPrice : 0;
  }

  get totalFee(): number {
    return this.listedPrice + this.extraAdultFee + this.extraChildFee;
  }

  submit() {
    if (this.adults < 1) {
      alert('Phải có ít nhất 1 người lớn!');
      return;
    }

    if (this.totalGuests > this.mPeople) {
      alert(`Tổng số người lớn và trẻ em (${this.totalGuests}) vượt quá giới hạn tối đa (${this.mPeople})!`);
      return;
    }

    this.ref.close({
      adults: this.adults,
      children: this.children,
      babies: this.babies,
    });
  }

  cancel() {
    this.ref.close(null);
  }
}
