import { Location } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'ngx-not-found',
  styleUrls: ['./not-found.component.scss'],
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {

  constructor(private location: Location) {}

  goBack() {
    this.location.back(); // ← Quay lại trang trước đó
  }
}
