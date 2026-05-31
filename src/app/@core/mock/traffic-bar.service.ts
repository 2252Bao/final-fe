import { Injectable } from '@angular/core';
import { TrafficBar, TrafficBarData } from '../data/traffic-bar';
import { of as observableOf, Observable } from 'rxjs';
import { PeriodsService } from './periods.service';

@Injectable()
export class TrafficBarService extends TrafficBarData {
  
  private data = {};

  constructor(private period: PeriodsService) {
    super();
    this.data = {
      week: this.getDataForWeekPeriod(),
      month: this.getDataForMonthPeriod(),
      year: this.getDataForYearPeriod(),
    };
  }

  getDataForWeekPeriod(): TrafficBar {
    return {
      data: [10, 15, 19, 7, 20, 13, 15],
      labels: this.period.getWeeks(),
      formatter: '{c0} MB',
    };
  }

  getDataForMonthPeriod(): TrafficBar {
    return {
      data: [0.5, 0.3, 0.8, 0.2, 0.3, 0.7, 0.8, 1, 0.7, 0.8, 0.6, 0.9],
      labels: this.period.getMonths(),
      formatter: '{c0} GB',
    };
  }

  getDataForYearPeriod(): TrafficBar {
    return {
      data: [20, 40, 60],
      labels: ['2023', '2024', '2025'],
      formatter: '{c0} GB',
    };
  }

  // ===> Hàm gốc cho card 1
  getTrafficBarData(period: string): Observable<TrafficBar> {
    if (period.includes('-')) {
      return observableOf(this.getDataForWeekPeriod());
    } else if (period.length === 4) {
      return observableOf(this.getDataForMonthPeriod());
    } else if (period === 'all') {
      return observableOf(this.getDataForYearPeriod());
    }
    return observableOf(this.getDataForWeekPeriod());
  }

  // ===> Hàm mới cho card 2
  getTrafficBarData2(period: string): Observable<TrafficBar> {
    if (period.includes('-')) {
      return observableOf(this.getDataForWeekPeriodCustomer());
    } else if (period.length === 4) {
      return observableOf(this.getDataForMonthPeriodCustomer());
    } else if (period === 'all') {
      return observableOf(this.getDataForYearPeriodCustomer());
    }
    return observableOf(this.getDataForWeekPeriodCustomer());
  }

  // 🌟 Các hàm sinh data khác cho "khách hàng" (ví dụ số lượng nhỏ hơn)

  getDataForWeekPeriodCustomer(): TrafficBar {
    return {
      data: [5, 8, 6, 7, 9, 6, 5],
      labels: this.period.getWeeks(),
      formatter: '{c0} KH', // KH = khách hàng
    };
  }

  getDataForMonthPeriodCustomer(): TrafficBar {
    return {
      data: [50, 70, 80, 65, 75, 90, 95, 85, 80, 78, 70, 68],
      labels: this.period.getMonths(),
      formatter: '{c0} KH',
    };
  }

  getDataForYearPeriodCustomer(): TrafficBar {
    return {
      data: [200, 300, 400],
      labels: ['2023', '2024', '2025'],
      formatter: '{c0} KH',
    };
  }
}
