import { Component, Input, OnInit } from '@angular/core';

interface Booking {
  id: string;
  roomId: string;
  startTime: Date;
  endTime: Date;
}

@Component({
  selector: 'ngx-month-view',
  templateUrl: './month-view.component.html',
  styleUrls: ['./month-view.component.scss']
})
export class MonthViewComponent implements OnInit {
  @Input() date!: Date;
  @Input() bookings: Booking[] = [];

  weeks: Date[][] = [];

  ngOnInit() {
    const firstDay = new Date(this.date.getFullYear(), this.date.getMonth(), 1);
    const lastDay = new Date(this.date.getFullYear(), this.date.getMonth() + 1, 0);
    const start = new Date(firstDay);
    start.setDate(start.getDate() - start.getDay());

    let current = new Date(start);
    while (current <= lastDay || current.getDay() !== 0) {
      const week: Date[] = [];
      for (let i = 0; i < 7; i++) {
        week.push(new Date(current));
        current.setDate(current.getDate() + 1);
      }
      this.weeks.push(week);
    }
  }

  getBookingsForDay(day: Date): Booking[] {
    return this.bookings.filter(b => new Date(b.startTime).toDateString() === day.toDateString());
  }
}
