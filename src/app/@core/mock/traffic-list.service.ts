import { Injectable } from '@angular/core';
import { of as observableOf, Observable } from 'rxjs';
import { PeriodsService } from './periods.service';
import { TrafficList, TrafficListData } from '../data/traffic-list';

@Injectable()
export class TrafficListService extends TrafficListData {

  private getRandom = (maxValue: number) => Math.round(Math.random() * maxValue);
  private data = {};

  constructor(private period: PeriodsService) {
    super();
    this.data = {
      '2023': {
        month: this.getDataMonth('2023'),
        year: this.getDataYear('2023'),
      },
      '2024': {
        month: this.getDataMonth('2024'),
        year: this.getDataYear('2024'),
      },
      '2025': {
        month: this.getDataMonth('2025'),
        year: this.getDataYear('2025'),
      },
    };
  }

  // ===== Generate danh sách Tháng/Năm =====
  private getDataMonth(year: string): TrafficList[] {
    const months = this.period.getMonths().map((_, idx) => `Tháng ${idx + 1}/${year}`);
    return this.reduceData(months);
  }

  private getDataYear(year: string): TrafficList[] {
    const years = [`Năm ${parseInt(year) - 2}`, `Năm ${parseInt(year) - 1}`, `Năm ${year}`];
    return this.reduceData(years);
  }

  private generateDaysOfMonth(month: number, year: number): string[] {
    const daysInMonth = new Date(year, month, 0).getDate();
    const days: string[] = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const dayStr = day.toString().padStart(2, '0');
      const monthStr = month.toString().padStart(2, '0');
      days.push(`${dayStr}/${monthStr}/${year}`);
    }
    return days;
  }

  // ===== Reduce data cho Doanh thu =====
  private reduceData(timePeriods: string[]): TrafficList[] {
    const tempData = timePeriods.map((timePeriod, index) => {
      const prevDate = index > 0 ? timePeriods[index - 1] : timePeriods[0];
      const prevValue = this.getRandom(10_000_000_000);
      const nextValue = this.getRandom(10_000_000_000);
      return { timePeriod, prevDate, prevValue, nextValue };
    });

    let maxValue = 0;
    for (const item of tempData) {
      if (item.prevValue > maxValue) maxValue = item.prevValue;
      if (item.nextValue > maxValue) maxValue = item.nextValue;
    }

    return tempData.map(({ timePeriod, prevDate, prevValue, nextValue }) => {
      const deltaRaw = ((nextValue - prevValue) / (prevValue || 1)) * 100;
      const deltaValue = Math.round(Math.abs(deltaRaw) * 100) / 100;
      const isUp = deltaRaw >= 0;

      return {
        date: timePeriod,
        value: nextValue,
        delta: { up: isUp, value: deltaValue },
        comparison: {
          prevDate,
          prevValue: Math.round((prevValue / maxValue) * 100),
          nextDate: timePeriod,
          nextValue: Math.round((nextValue / maxValue) * 100),
        },
      };
    });
  }

  // ===== Reduce data cho Số lượng khách hàng =====
  private reduceDataCustomer(timePeriods: string[]): TrafficList[] {
    const tempData = timePeriods.map((timePeriod, index) => {
      const prevDate = index > 0 ? timePeriods[index - 1] : timePeriods[0];
      const prevValue = this.getRandom(5000);
      const nextValue = this.getRandom(5000);
      return { timePeriod, prevDate, prevValue, nextValue };
    });

    let maxValue = 0;
    for (const item of tempData) {
      if (item.prevValue > maxValue) maxValue = item.prevValue;
      if (item.nextValue > maxValue) maxValue = item.nextValue;
    }

    return tempData.map(({ timePeriod, prevDate, prevValue, nextValue }) => {
      const deltaRaw = ((nextValue - prevValue) / (prevValue || 1)) * 100;
      const deltaValue = Math.round(Math.abs(deltaRaw) * 100) / 100;
      const isUp = deltaRaw >= 0;

      return {
        date: timePeriod,
        value: nextValue,
        delta: { up: isUp, value: deltaValue },
        comparison: {
          prevDate,
          prevValue: Math.round((prevValue / maxValue) * 100),
          nextDate: timePeriod,
          nextValue: Math.round((nextValue / maxValue) * 100),
        },
      };
    });
  }

  // ===== API cho Card 1 - Doanh thu =====
  getTrafficListData(periodString: string): Observable<TrafficList[]> {
    if (!periodString) return observableOf([]);

    if (periodString.includes('-')) {
      const [yearStr, monthStr] = periodString.split('-');
      const days = this.generateDaysOfMonth(parseInt(monthStr), parseInt(yearStr));
      return observableOf(this.reduceData(days));
    }

    if (periodString.length === 4) {
      return observableOf(this.data[periodString]?.month || []);
    }

    if (periodString === 'all') {
      return observableOf(this.data['2025']?.year || []);
    }

    return observableOf([]);
  }

  // ===== API cho Card 2 - Số lượng khách hàng =====
  getTrafficListData2(periodString: string): Observable<TrafficList[]> {
    if (!periodString) return observableOf([]);

    if (periodString.includes('-')) {
      const [yearStr, monthStr] = periodString.split('-');
      const days = this.generateDaysOfMonth(parseInt(monthStr), parseInt(yearStr));
      return observableOf(this.reduceDataCustomer(days));
    }

    if (periodString.length === 4) {
      const months = this.period.getMonths().map((_, idx) => `Tháng ${idx + 1}/${periodString}`);
      return observableOf(this.reduceDataCustomer(months));
    }

    if (periodString === 'all') {
      const years = ['Năm 2023', 'Năm 2024', 'Năm 2025'];
      return observableOf(this.reduceDataCustomer(years));
    }

    return observableOf([]);
  }
}
