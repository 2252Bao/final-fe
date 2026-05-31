import {
  AfterViewInit,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
} from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { delay, takeWhile } from 'rxjs/operators';
import { LayoutService } from '../../../../@core/utils/layout.service';
import { OutlineData } from '../../../../@core/data/visitors-analytics';

@Component({
  selector: 'ngx-visitors-analytics-chart',
  styleUrls: ['./visitors-analytics-chart.component.scss'],
  template: `
    <div echarts
         [options]="option"
         [merge]="option"
         class="echart"
         (chartInit)="onChartInit($event)">
    </div>
  `,
})
export class ECommerceVisitorsAnalyticsChartComponent implements AfterViewInit, OnDestroy, OnChanges {

  private alive = true;

  @Input() chartData: {
    innerLine: number[];
    outerLine: OutlineData[];
  };

  option: any;
  echartsIntance: any;

  constructor(
    private theme: NbThemeService,
    private layoutService: LayoutService,
  ) {
    this.layoutService.onSafeChangeLayoutSize()
      .pipe(takeWhile(() => this.alive))
      .subscribe(() => this.resizeChart());
  }

  ngAfterViewInit(): void {
    this.theme.getJsTheme()
      .pipe(delay(1), takeWhile(() => this.alive))
      .subscribe(config => {
        const eTheme: any = config.variables.visitors;
        this.setOptions(eTheme);
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.chartData && changes.chartData.currentValue) {
      this.theme.getJsTheme()
        .pipe(delay(1), takeWhile(() => this.alive))
        .subscribe(config => {
          const eTheme: any = config.variables.visitors;
          this.setOptions(eTheme);
        });
    }
  }

  setOptions(eTheme) {
    this.option = {
      legend: {
        data: ['Khách mới', 'Khách quay lại'],
        top: 'top',
        textStyle: {
          color: eTheme.legendTextColor || eTheme.axisTextColor,
          fontSize: eTheme.axisFontSize,
        },
      },
      color: ['#28a745', '#007bff'], // ✅ xanh lá & xanh dương

      grid: {
        left: 40,
        top: 60,
        right: 0,
        bottom: 60,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: eTheme.tooltipLineColor,
            width: eTheme.tooltipLineWidth,
          },
        },
        textStyle: {
          color: eTheme.tooltipTextColor,
          fontSize: 20,
          fontWeight: eTheme.tooltipFontWeight,
        },
        position: 'top',
        backgroundColor: eTheme.tooltipBg,
        borderColor: eTheme.tooltipBorderColor,
        borderWidth: 1,
        formatter: (params) => {
          return `${params[0].seriesName}: ${Math.round(parseInt(params[0].value, 10))}`;
        },
        extraCssText: eTheme.tooltipExtraCss,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        offset: 25,
        data: this.chartData?.outerLine?.map(i => i.label) ?? [],
        axisTick: { show: false },
        axisLabel: {
          color: eTheme.axisTextColor,
          fontSize: eTheme.axisFontSize,
        },
        axisLine: {
          lineStyle: {
            color: eTheme.axisLineColor,
            width: '2',
          },
        },
      },
      yAxis: {
        type: 'value',
        boundaryGap: false,
        axisLine: {
          lineStyle: {
            color: eTheme.axisLineColor,
            width: '1',
          },
        },
        axisLabel: {
          color: eTheme.axisTextColor,
          fontSize: eTheme.axisFontSize,
        },
        axisTick: { show: false },
        splitLine: {
          lineStyle: {
            color: eTheme.yAxisSplitLine,
            width: '1',
          },
        },
      },
      series: [
        this.getInnerLine(eTheme),
        this.getOuterLine(eTheme),
      ],
    };
  }

  getInnerLine(eTheme) {
    return {
      name: 'Khách mới',
      type: 'line',
      smooth: true,
      symbolSize: 20,
      color: '#28a745', // đỏ cho legend
      tooltip: {
        show: false,
        extraCssText: '',
      },
      itemStyle: {
        normal: { opacity: 0 },
        emphasis: { opacity: 0 },
      },
      lineStyle: {
        normal: {
          width: eTheme.innerLineWidth,
          type: eTheme.innerLineStyle,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1),
        },
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: eTheme.innerAreaGradFrom },
            { offset: 1, color: eTheme.innerAreaGradTo },
          ]),
          opacity: 1,
        },
      },
      data: this.chartData?.innerLine ?? [],
    };
  }

  getOuterLine(eTheme) {
    return {
      name: 'Khách quay lại',
      type: 'line',
      smooth: true,
      symbolSize: 20,
      color: '#36a2eb', // xanh cho legend
      itemStyle: {
        normal: { opacity: 0 },
        emphasis: {
          color: '#007bff',
          borderColor: eTheme.itemBorderColor,
          borderWidth: 2,
          opacity: 1,
        },
      },
      lineStyle: {
        normal: {
          width: eTheme.lineWidth,
          type: eTheme.lineStyle,
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: eTheme.lineGradFrom },
            { offset: 1, color: eTheme.lineGradTo },
          ]),
          shadowColor: eTheme.lineShadow,
          shadowBlur: 6,
          shadowOffsetY: 12,
        },
      },
      areaStyle: {
        normal: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: eTheme.areaGradFrom },
            { offset: 1, color: eTheme.areaGradTo },
          ]),
        },
      },
      data: this.chartData?.outerLine?.map(i => i.value) ?? [],
    };
  }

  onChartInit(echarts) {
    this.echartsIntance = echarts;
  }

  resizeChart() {
    if (this.echartsIntance) {
      this.echartsIntance.resize();
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
