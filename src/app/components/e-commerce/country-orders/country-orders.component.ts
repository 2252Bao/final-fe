import { Component, OnDestroy, OnInit } from '@angular/core';
import { NbMediaBreakpoint, NbMediaBreakpointsService, NbThemeService } from '@nebular/theme';
import { takeWhile } from 'rxjs/operators';
import { CountryOrderData } from '../../../@core/data/country-order';

@Component({
  selector: 'ngx-country-orders',
  styleUrls: ['./country-orders.component.scss'],
  template: `
    <nb-card [size]="breakpoint.width >= breakpoints.md ? 'medium' : 'giant'">
      <nb-card-header>Có {{ totalHotels }} khách sạn trên toàn hệ thống</nb-card-header>
      <nb-card-body>
        <ngx-country-orders-map (selectEvent)="selectCountryById($event)"
                                countryId="Nghệ An">
        </ngx-country-orders-map>
        <ngx-country-orders-chart [countryName]="countryName"
                                  [data]="countryData"
                                  [labels]="countriesCategories"
                                  [maxValue]="maxValue">
        </ngx-country-orders-chart>
      </nb-card-body>
    </nb-card>
  `,
})
export class CountryOrdersComponent implements OnInit, OnDestroy {

  private alive = true;

  countryName = '';
  countryData: number[] = [];
  countriesCategories: string[] = [];
  maxValue = 0;
  totalHotels = 0; // ✅ Thêm biến tổng khách sạn
  breakpoint: NbMediaBreakpoint = { name: '', width: 0 };
  breakpoints: any;

  constructor(private themeService: NbThemeService,
              private breakpointService: NbMediaBreakpointsService,
              private countryOrderService: CountryOrderData) {
    this.breakpoints = this.breakpointService.getBreakpointsMap();
  }

  ngOnInit() {
    this.themeService.onMediaQueryChange()
      .pipe(takeWhile(() => this.alive))
      .subscribe(([oldValue, newValue]) => {
        this.breakpoint = newValue;
      });

    // Lấy categories (Luxury / Grand / Holiday / MuongThanh)
    this.countryOrderService.getCountriesCategories()
      .pipe(takeWhile(() => this.alive))
      .subscribe((categories) => {
        this.countriesCategories = categories;

        // Sau khi có labels, tính tổng số khách sạn toàn hệ thống
        this.calculateTotalHotels();
      });
  }

  selectCountryById(countryName: string) {
    this.countryName = countryName;

    this.countryOrderService.getCountriesCategoriesData(countryName)
      .pipe(takeWhile(() => this.alive))
      .subscribe((countryData) => {
        this.countryData = countryData;
        this.maxValue = Math.max(...countryData, 5); // tự động maxValue
      });
  }

  calculateTotalHotels() {
    // Lấy toàn bộ danh sách tỉnh => sum tổng số khách sạn toàn hệ thống
    const provinces = [
      'Nghệ An', 'Quảng Ninh', 'Khánh Hòa', 'Đà Nẵng', 'Quảng Bình',
      'Cà Mau', 'Cần Thơ', 'Kiên Giang', 'Sơn La', 'Hà Nội',
      'Thanh Hóa', 'Quảng Nam', 'TP Hồ Chí Minh', 'Bắc Ninh',
      'Phú Thọ', 'Hà Nam', 'Lào Cai', 'Tuyên Quang', 'Điện Biên',
      'Bắc Giang', 'Cao Bằng', 'Hà Tĩnh', 'Bình Thuận', 'Bình Định',
      'Lâm Đồng', 'Bà Rịa Vũng Tàu', 'Thừa Thiên Huế', 'Quảng Ngãi'
    ];

    provinces.forEach(province => {
      this.countryOrderService.getCountriesCategoriesData(province)
        .pipe(takeWhile(() => this.alive))
        .subscribe((provinceData) => {
          this.totalHotels += provinceData.reduce((acc, cur) => acc + cur, 0);
        });
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
