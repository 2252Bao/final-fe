import { Injectable } from '@angular/core';
import { of as observableOf, Observable } from 'rxjs';
import { PeriodsService } from './periods.service';
import { OutlineData, VisitorsAnalyticsData } from '../data/visitors-analytics';

@Injectable()
export class VisitorsAnalyticsService extends VisitorsAnalyticsData {

  constructor(private periodService: PeriodsService) {
    super();
  }

  private pieChartValue = 75;

  private mockDateData = Array.from({ length: 3 * 365 }, (_, i) => {
    const date = new Date(2023, 0, 1);
    date.setDate(date.getDate() + i);
    return {
      date,
      inner: 100 + (i % 50),
      outer: 120 + (i % 5) * 10,
    };
  });

  private filterByPeriod(period: string, year: string, month: string) {
    const filtered = this.mockDateData.filter(entry => {
      const entryYear = entry.date.getFullYear().toString();
      const entryMonth = (entry.date.getMonth() + 1).toString().padStart(2, '0');

      if (period === 'day') {
        return entryYear === year && entryMonth === month;
      } else if (period === 'month') {
        return entryYear === year;
      } else {
        return true;
      }
    });

    console.log(`[DEBUG] ${period} - ${year}/${month} → ${filtered.length} items`);
    return filtered;
  }

  getInnerLineChartData(period: string, year: string, month: string): Observable<number[]> {
    const filtered = this.filterByPeriod(period, year, month);

    if (period === 'month') {
      const monthlySums = Array(12).fill(0);
      const monthlyCounts = Array(12).fill(0);

      filtered.forEach(e => {
        const monthIndex = e.date.getMonth();
        monthlySums[monthIndex] += e.inner;
        monthlyCounts[monthIndex] += 1;
      });

      const monthlyAverages = monthlySums.map((sum, i) =>
        monthlyCounts[i] > 0 ? sum / monthlyCounts[i] : 0
      );

      const noisyAverages = monthlyAverages.map(avg => {
        const fluctuation = (Math.random() * 0.1 - 0.05) * avg;
        return Math.round(avg + fluctuation);
      });

      return observableOf(noisyAverages);
    }

    if (period === 'year') {
      const yearMap = new Map<number, { total: number, count: number }>();

      filtered.forEach(e => {
        const year = e.date.getFullYear();
        if (!yearMap.has(year)) {
          yearMap.set(year, { total: 0, count: 0 });
        }
        const y = yearMap.get(year);
        y.total += e.inner;
        y.count += 1;
      });

      const result: number[] = Array.from(yearMap.entries()).map(([_, { total, count }]) => {
        const avg = total / count;
        const fluctuation = (Math.random() * 0.1 - 0.05) * avg;
        return Math.round(avg + fluctuation);
      });

      return observableOf(result);
    }

    // Theo ngày
    return observableOf(filtered.map(e => e.inner));
  }

  getOutlineLineChartData(period: string, year: string, month: string): Observable<OutlineData[]> {
    const filtered = this.filterByPeriod(period, year, month);

    if (period === 'month') {
      const monthMap = new Map<number, { total: number, count: number }>();

      filtered.forEach(e => {
        const month = e.date.getMonth();
        if (!monthMap.has(month)) {
          monthMap.set(month, { total: 0, count: 0 });
        }
        const current = monthMap.get(month);
        current.total += e.outer;
        current.count += 1;
      });

      const result: OutlineData[] = Array.from(monthMap.entries()).map(([month, { total, count }]) => ({
        label: `Tháng ${month + 1}`,
        value: Math.round((total / count) * (1 + (Math.random() * 0.1 - 0.05))),
      }));

      return observableOf(result);
    }

    if (period === 'year') {
      const yearMap = new Map<number, { total: number, count: number }>();

      filtered.forEach(e => {
        const year = e.date.getFullYear();
        if (!yearMap.has(year)) {
          yearMap.set(year, { total: 0, count: 0 });
        }
        const current = yearMap.get(year);
        current.total += e.outer;
        current.count += 1;
      });

      const result: OutlineData[] = Array.from(yearMap.entries()).map(([year, { total, count }]) => ({
        label: `Năm ${year}`,
        value: Math.round((total / count) * (1 + (Math.random() * 0.1 - 0.05))),
      }));

      return observableOf(result);
    }

    // fallback: theo ngày
    const labels = filtered.map(e => `Ngày ${e.date.getDate()}`);
    const result: OutlineData[] = filtered.map((e, i) => ({
      label: labels[i],
      value: e.outer,
    }));

    return observableOf(result);
  }

  getPieChartData(period: string, year: string, month: string): Observable<number> {
    return observableOf(this.pieChartValue);
  }
}
