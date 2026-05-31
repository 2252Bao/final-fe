import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'ngx-traffic-cards-header',
  styleUrls: ['./traffic-cards-header.component.scss'],
  templateUrl: './traffic-cards-header.component.html',
})
export class TrafficCardsHeaderComponent implements OnDestroy {
  private alive = true;

  @Input() title: string = 'Tiêu đề';   // 🌟 Thêm dòng này
  @Output() periodChange = new EventEmitter<{ period: string, year?: string, month?: string }>();

  @Input() type: string = 'day';
  selectedYear: string = '2025';
  selectedMonth: string = '01';

  types = [
    { value: 'day', text: 'Theo ngày' },
    { value: 'month', text: 'Theo tháng' },
    { value: 'year', text: 'Theo năm' },
  ];

  months = [
    { value: '01', text: 'Tháng 1' },
    { value: '02', text: 'Tháng 2' },
    { value: '03', text: 'Tháng 3' },
    { value: '04', text: 'Tháng 4' },
    { value: '05', text: 'Tháng 5' },
    { value: '06', text: 'Tháng 6' },
    { value: '07', text: 'Tháng 7' },
    { value: '08', text: 'Tháng 8' },
    { value: '09', text: 'Tháng 9' },
    { value: '10', text: 'Tháng 10' },
    { value: '11', text: 'Tháng 11' },
    { value: '12', text: 'Tháng 12' },
  ];

  years = [
    { value: '2023', text: 'Năm 2023' },
    { value: '2024', text: 'Năm 2024' },
    { value: '2025', text: 'Năm 2025' },
  ];

  currentTheme: string;

  constructor(private themeService: NbThemeService) {
    this.themeService.getJsTheme()
      .pipe(takeWhile(() => this.alive))
      .subscribe(theme => {
        this.currentTheme = theme.name;
      });
  }

  changePeriod(period: string): void {
    this.type = period;
    if (period !== 'day') {
      this.selectedMonth = '01';
    }
    if (period === 'year') {
      this.selectedYear = '2025';
    }
    this.emitPeriodSelection();
  }

  changeYear(year: string): void {
    this.selectedYear = year;
    this.emitPeriodSelection();
  }

  changeMonth(month: string): void {
    this.selectedMonth = month;
    this.emitPeriodSelection();
  }

  private emitPeriodSelection() {
    this.periodChange.emit({
      period: this.type,
      year: (this.type === 'day' || this.type === 'month') ? this.selectedYear : undefined,
      month: this.type === 'day' ? this.selectedMonth : undefined,
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
