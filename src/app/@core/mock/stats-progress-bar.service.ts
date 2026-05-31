import { Injectable } from '@angular/core';
import { of as observableOf, Observable } from 'rxjs';
import { ProgressInfo, StatsProgressBarData } from '../data/stats-progress-bar';

@Injectable()
export class StatsProgressBarService extends StatsProgressBarData {
  private progressInfoData: ProgressInfo[] = [
    {
      title: 'Số phòng đã đặt hôm nay',
      value: 182,
      activeProgress: 65,
      description: 'Cao hơn hôm qua (65%)',
    },
    {
      title: 'Khách mới đăng ký hôm nay',
      value: 57,
      activeProgress: 45,
      description: 'Cao hơn hôm qua (45%)',
    },
    {
      title: 'Doanh thu hôm nay',
      value: 87500000,
      activeProgress: 80,
      description: 'Tăng trưởng so với hôm qua (80%)',
    },
  ];

  getProgressInfoData(): Observable<ProgressInfo[]> {
    return observableOf(this.progressInfoData);
  }
}
