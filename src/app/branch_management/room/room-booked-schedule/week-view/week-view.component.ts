import { Component, Input, OnInit } from '@angular/core';

interface Booking {
  id: string;
  roomId: string;
  startTime: Date;
  endTime: Date;
}

@Component({
  selector: 'ngx-week-view',
  templateUrl: './week-view.component.html',
  styleUrls: ['./week-view.component.scss']
})
export class WeekViewComponent implements OnInit {
  @Input() date!: Date;
  @Input() bookings: Booking[] = [];

  daysOfWeek: Date[] = [];

  ngOnInit() {
    const startOfWeek = new Date(this.date);
    startOfWeek.setDate(this.date.getDate() - this.date.getDay());

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      this.daysOfWeek.push(day);
    }
  }

  getBookingsForDay(day: Date): Booking[] {
    return this.bookings.filter(b => new Date(b.startTime).toDateString() === day.toDateString());
  }
}
