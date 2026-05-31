import { Location } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'ngx-access-denied',
  templateUrl: './access-denied.component.html',
  styleUrls: ['./access-denied.component.scss'],
})
export class AccessDeniedComponent {
  constructor(private location: Location) {}

  goBack() {
    this.location.back(); // Quay lại trang trước
  }
}
