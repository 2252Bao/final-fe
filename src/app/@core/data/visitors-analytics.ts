import { Observable } from 'rxjs';

export interface OutlineData {
  label: string;
  value: number;
}

export abstract class VisitorsAnalyticsData {
  abstract getInnerLineChartData(period: string, year: string, month: string): Observable<number[]>;
  abstract getOutlineLineChartData(period: string, year: string, month: string): Observable<OutlineData[]>;
  abstract getPieChartData(period: string, year: string, month: string): Observable<number>;
}
