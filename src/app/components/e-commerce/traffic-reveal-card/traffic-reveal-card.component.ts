import { Component, OnDestroy } from '@angular/core';
import { TrafficList, TrafficListData } from '../../../@core/data/traffic-list';
import { TrafficBarData, TrafficBar } from '../../../@core/data/traffic-bar';
import { takeWhile } from 'rxjs/operators';
import { NbThemeService } from '@nebular/theme';

@Component({
  selector: 'ngx-traffic-reveal-card',
  styleUrls: ['./traffic-reveal-card.component.scss'],
  templateUrl: './traffic-reveal-card.component.html',
})
export class TrafficRevealCardComponent implements OnDestroy {
  private alive = true;

  trafficListData: TrafficList[] = [];
  trafficListData2: TrafficList[] = [];

  chartOptions1: any = {};
  chartOptions2: any = {};

  currentEchartsTheme: any;

  revealed = false;

  period1: string = 'day';
  year1: string = '2025';
  month1: string = '01';

  period2: string = 'month';
  year2: string = '2024';
  month2: string = '01';

  constructor(
    private themeService: NbThemeService,
    private trafficListService1: TrafficListData,
    private trafficBarService1: TrafficBarData,
    private trafficListService2: TrafficListData,
    private trafficBarService2: TrafficBarData,
  ) {
    this.themeService.getJsTheme().subscribe(theme => {
      this.currentEchartsTheme = theme.variables.echarts;
      this.loadCard1Data();
      this.loadCard2Data();
    });
  }

  toggleView() {
    this.revealed = !this.revealed;
  }

  loadCard1Data() {
    const periodString = this.buildPeriodString(this.period1, this.year1, this.month1);
    this.trafficListService1.getTrafficListData(periodString)
      .pipe(takeWhile(() => this.alive))
      .subscribe(data => {
        this.trafficListData = data;
        this.chartOptions1 = this.buildChartOptions(data, '#F9C74F'); // vàng da
      });
  }

  loadCard2Data() {
    const periodString = this.buildPeriodString(this.period2, this.year2, this.month2);
    this.trafficListService2.getTrafficListData2(periodString)
      .pipe(takeWhile(() => this.alive))
      .subscribe(data => {
        this.trafficListData2 = data;
        this.chartOptions2 = this.buildChartOptions(data, '#CE93D8'); // tím nhạt
      });
  }

  setPeriodCard1(value: { period: string, year?: string, month?: string }) {
    this.period1 = value.period;
    this.year1 = value.year || '';
    this.month1 = value.month || '';
    this.loadCard1Data();
  }

  setPeriodCard2(value: { period: string, year?: string, month?: string }) {
    this.period2 = value.period;
    this.year2 = value.year || '';
    this.month2 = value.month || '';
    this.loadCard2Data();
  }

  private buildPeriodString(period: string, year: string, month?: string): string {
    if (period === 'day' && year && month) return `${year}-${month}`;
    if (period === 'month' && year) return year;
    if (period === 'year') return 'all';
    return '';
  }

  buildChartOptions(data: TrafficList[], color: string): any {
    const xAxisData = data.map(d => d.date);
    const yAxisData = data.map(d => d.value);

    const theme = this.currentEchartsTheme || {};

    return {
      backgroundColor: theme.bg,
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: xAxisData,
        axisLabel: {
          rotate: 30,
          color: theme.textColor || '#ffffff',
        },
        axisLine: {
          lineStyle: {
            color: theme.axisLineColor || '#888888',
          },
        },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: theme.textColor || '#ffffff',
        },
        axisLine: {
          lineStyle: {
            color: theme.axisLineColor || '#888888',
          },
        },
        splitLine: {
          lineStyle: {
            color: theme.splitLineColor || '#444444',
          },
        },
      },
      series: [{
        type: 'bar',
        data: yAxisData,
        itemStyle: {
          color: color,
          borderRadius: [4, 4, 0, 0],
        },
        barWidth: '60%',
      }],
    };
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
