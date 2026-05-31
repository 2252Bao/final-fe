import { Injectable } from '@angular/core';
import { of as observableOf, Observable } from 'rxjs';
import { CountryOrderData } from '../data/country-order';

@Injectable()
export class CountryOrderService extends CountryOrderData {

  // Các phân khúc khách sạn
  private hotelCategories = ['Luxury', 'Grand', 'Holiday', 'Standard'];

  // Thống kê số lượng khách sạn theo từng tỉnh và từng phân khúc
  private provinceHotelData = {
    'Nghệ An': { Luxury: 2, Grand: 3, Holiday: 2, Standard: 5 },
    'Quảng Ninh': { Luxury: 3, Grand: 3, Holiday: 1, Standard: 1 },
    'Khánh Hòa': { Luxury: 3, Grand: 2, Holiday: 0, Standard: 0 },
    'Đà Nẵng': { Luxury: 2, Grand: 2, Holiday: 0, Standard: 0 },
    'Quảng Bình': { Luxury: 1, Grand: 0, Holiday: 1, Standard: 0 },
    'Cà Mau': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Cần Thơ': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Kiên Giang': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Sơn La': { Luxury: 1, Grand: 0, Holiday: 1, Standard: 0 },
    'Hà Nội': { Luxury: 0, Grand: 3, Holiday: 0, Standard: 0 },
    'Thanh Hóa': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 0 },
    'Quảng Nam': { Luxury: 1, Grand: 1, Holiday: 1, Standard: 0 },
    'TP. Hồ Chí Minh': { Luxury: 1, Grand: 1, Holiday: 0, Standard: 0 },
    'Bắc Ninh': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Phú Thọ': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Hà Nam': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Lào Cai': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 1 },
    'Tuyên Quang': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 0 },
    'Điện Biên': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 0 },
    'Hải Phòng': { Luxury: 0, Grand: 0, Holiday: 0, Standard: 0 },
    'Bắc Giang': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 0 },
    'Cao Bằng': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Hà Tĩnh': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 0 },
    'Bình Thuận': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
    'Bình Định': { Luxury: 0, Grand: 0, Holiday: 0, Standard: 1 },
    'Lâm Đồng': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
    'Bà Rịa Vũng Tàu': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
    'Thừa Thiên Huế': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
    'Quảng Ngãi': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
    'Bình Dương': { Luxury: 0, Grand: 0, Holiday: 0, Standard: 0 },
    'Lai Châu': { Luxury: 0, Grand: 0, Holiday: 0, Standard: 1 },
  };

  private hotelCategoriesLength = this.hotelCategories.length;

  getCountriesCategories(): Observable<string[]> {
    // trả về danh sách phân khúc
    return observableOf(this.hotelCategories);
  }

  getCountriesCategoriesData(province: string): Observable<number[]> {
    // trả về số lượng khách sạn từng phân khúc theo tỉnh
    const provinceData = this.provinceHotelData[province];

    if (!provinceData) {
      // Nếu tỉnh không tồn tại, trả mảng toàn 0
      return observableOf(Array(this.hotelCategoriesLength).fill(0));
    }

    const result = [
      provinceData.Luxury || 0,
      provinceData.Grand || 0,
      provinceData.Holiday || 0,
      provinceData.Standard || 0,
    ];

    return observableOf(result);
  }
}
