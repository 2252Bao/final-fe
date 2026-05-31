import { Component, Input, OnInit } from '@angular/core';

interface Booking {
  id: string;
  roomId: string;
  startTime: Date;
  endTime: Date;
}

@Component({
  selector: 'ngx-day-view',
  templateUrl: './day-view.component.html',
  styleUrls: ['./day-view.component.scss']
})
export class DayViewComponent implements OnInit {
  @Input() date!: Date;
  @Input() bookings: Booking[] = [];

  hours: number[] = Array.from({ length: 24 }, (_, i) => i);
  bookingsOfTheDay: Booking[] = [];

  ngOnInit() {
    this.bookingsOfTheDay = this.bookings.filter(b => {
      return new Date(b.startTime).toDateString() === this.date.toDateString();
    });
  }

  getBookingByHour(hour: number): Booking | null {
    return this.bookingsOfTheDay.find(b => {
      const start = new Date(b.startTime).getHours();
      const end = new Date(b.endTime).getHours();
      return hour >= start && hour < end;
    }) || null;
  }
}
