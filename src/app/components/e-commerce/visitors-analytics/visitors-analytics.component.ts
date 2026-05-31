import { Component, OnDestroy } from '@angular/core';
import { takeWhile } from 'rxjs/operators';
import { NbThemeService } from '@nebular/theme';
import { OutlineData, VisitorsAnalyticsData } from '../../../@core/data/visitors-analytics';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'ngx-ecommerce-visitors-analytics',
  styleUrls: ['./visitors-analytics.component.scss'],
  templateUrl: './visitors-analytics.component.html',
})
export class ECommerceVisitorsAnalyticsComponent implements OnDestroy {
  private alive = true;

  pieChartValue: number;
  chartLegend: { iconColor: string; title: string }[];
  visitorsAnalyticsData: { innerLine: number[]; outerLine: OutlineData[]; };

  period: string = 'day';
  selectedYear: string = '2025';
  selectedMonth: string = '01';

  constructor(
    private themeService: NbThemeService,
    private visitorsAnalyticsChartService: VisitorsAnalyticsData
  ) {
    this.themeService.getJsTheme()
      .pipe(takeWhile(() => this.alive))
      .subscribe(theme => {
        this.setLegendItems(theme.variables.visitorsLegend);
      });

    this.loadData();
  }

  onPeriodChange(event: { period: string; year?: string; month?: string }) {
    this.period = event.period;
    this.selectedYear = event.year ?? '';
    this.selectedMonth = event.month ?? '';
    this.loadData();
  }

  loadData() {
    console.log('[LOAD DATA]', this.period, this.selectedYear, this.selectedMonth);
  
    forkJoin(
      this.visitorsAnalyticsChartService.getInnerLineChartData(this.period, this.selectedYear, this.selectedMonth),
      this.visitorsAnalyticsChartService.getOutlineLineChartData(this.period, this.selectedYear, this.selectedMonth),
      this.visitorsAnalyticsChartService.getPieChartData(this.period, this.selectedYear, this.selectedMonth)
    )
      .pipe(takeWhile(() => this.alive))
      .subscribe(([innerLine, outerLine, pieChartValue]) => {
        console.log('[DATA RECEIVED]');
        console.log('innerLine:', innerLine);
        console.log('outerLine:', outerLine);
        console.log('pieChartValue:', pieChartValue);
  
        this.visitorsAnalyticsData = { innerLine, outerLine };
        this.pieChartValue = pieChartValue;
      });
  }
  

  setLegendItems(visitorsLegend): void {
    this.chartLegend = [
      { iconColor: visitorsLegend.firstIcon, title: 'Khách mới' },
      { iconColor: visitorsLegend.secondIcon, title: 'Khách quay lại' },
    ];
  }

  ngOnDestroy() {
    this.alive = false;
  }
}