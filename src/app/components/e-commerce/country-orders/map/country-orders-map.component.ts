import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import * as L from 'leaflet';
import { CountryOrdersMapService } from './country-orders-map.service';
import { NbThemeService } from '@nebular/theme';
import { combineLatest } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { point } from '@turf/helpers';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';

@Component({
  selector: 'ngx-country-orders-map',
  styleUrls: ['./country-orders-map.component.scss'],
  template: `
    <div leaflet [leafletOptions]="options" [leafletLayers]="layers" (leafletMapReady)="mapReady($event)"></div>
  `,
})
export class CountryOrdersMapComponent implements OnDestroy {
  @Input() provinceId: string;
  @Output() selectEvent: EventEmitter<string> = new EventEmitter();

  layers = [];
  hotelLayerGroup = L.layerGroup();
  currentTheme: any;
  alive = true;
  selectedProvince;
  mapInstance: L.Map;

  private countryHotelData = {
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
    'TP Hồ Chí Minh': { Luxury: 1, Grand: 1, Holiday: 0, Standard: 0 },
    'Bắc Ninh': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Phú Thọ': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Hà Nam': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Lào Cai': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 1 },
    'Tuyên Quang': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 0 },
    'Điện Biên': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 0 },
    'Bắc Giang': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 0 },
    'Cao Bằng': { Luxury: 1, Grand: 0, Holiday: 0, Standard: 0 },
    'Hà Tĩnh': { Luxury: 0, Grand: 1, Holiday: 0, Standard: 0 },
    'Bình Thuận': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
    'Bình Định': { Luxury: 0, Grand: 0, Holiday: 0, Standard: 1 },
    'Lâm Đồng': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
    'Bà Rịa Vũng Tàu': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
    'Thừa Thiên Huế': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
    'Quảng Ngãi': { Luxury: 0, Grand: 0, Holiday: 1, Standard: 0 },
  };
  private provinceHasHotel = Object.keys(this.countryHotelData);

  options = {
    zoom: 5,
    minZoom: 4,
    maxZoom: 10,
    zoomControl: false,
    center: L.latLng({ lat: 16.0, lng: 108.0 }),
    maxBounds: new L.LatLngBounds(new L.LatLng(8, 102), new L.LatLng(24, 110)),
    maxBoundsViscosity: 1.0,
  };

  constructor(
    private ecMapService: CountryOrdersMapService,
    private theme: NbThemeService,
  ) {
    combineLatest([
      this.ecMapService.getCords(),
      this.theme.getJsTheme(),
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([cords, config]: [any, any]) => {
        this.currentTheme = config.variables.countryOrders;
        this.layers = [this.createGeoJsonLayer(cords)];
      });
  }

  mapReady(map: L.Map) {
    this.mapInstance = map;
    map.addControl(L.control.zoom({ position: 'bottomright' }));
    setTimeout(() => map.invalidateSize(), 0);
  }

  private createGeoJsonLayer(cords) {
    return L.geoJSON(cords, {
      style: (feature) => this.getProvinceStyle(feature),
      onEachFeature: (feature, layer) => this.onEachFeature(feature, layer),
    });
  }

  private getProvinceStyle(feature) {
    const provinceName = this.fixProvinceName(feature.properties.NAME_1);
    const hasHotel = this.provinceHasHotel.includes(provinceName);
    return {
      weight: this.currentTheme.countryBorderWidth,
      fillColor: hasHotel ? '#FFF9C4' : '#E0E0E0',
      fillOpacity: 1,
      color: this.currentTheme.countryBorderColor,
      opacity: 1,
    };
  }

  private onEachFeature(feature, layer) {
    const rawName = feature.properties.NAME_1;
    const fixedName = this.fixProvinceName(rawName);
    const hasHotel = this.provinceHasHotel.includes(fixedName);

    layer.bindTooltip(fixedName, {
      permanent: false,
      direction: 'center',
      className: 'leaflet-tooltip-own',
    });

    if (hasHotel) {
      layer.on({
        mouseover: (e) => this.highlightFeature(e.target),
        mouseout: (e) => this.moveout(e.target),
        click: (e) => this.selectFeature(e.target),
      });
    }
  }

  private highlightFeature(layer) {
    if (layer) {
      layer.setStyle({
        weight: this.currentTheme.hoveredCountryBorderWidth,
        fillColor: '#BA68C8',
        color: this.currentTheme.hoveredCountryBorderColor,
      });

      if (!L.Browser.ie && !L.Browser.opera12 && !L.Browser.edge) {
        layer.bringToFront();
      }
    }
  }

  private moveout(layer) {
    if (layer !== this.selectedProvince) {
      this.resetHighlight(layer);
      this.highlightFeature(this.selectedProvince);
    }
  }

  private resetHighlight(layer) {
    if (layer) {
      const geoJsonLayer = this.layers[0];
      geoJsonLayer.resetStyle(layer);
    }
  }

  private selectFeature(layer) {
    if (layer !== this.selectedProvince) {
      this.resetHighlight(this.selectedProvince);
      layer.setStyle({
        weight: this.currentTheme.hoveredCountryBorderWidth,
        fillColor: '#BA68C8',
        color: this.currentTheme.hoveredCountryBorderColor,
      });
      this.selectedProvince = layer;
    }

    const provinceName = this.fixProvinceName(layer.feature.properties.NAME_1);
    this.selectEvent.emit(provinceName);

    const bounds = (layer as any).getBounds();
    if (this.mapInstance && bounds) {
      this.mapInstance.fitBounds(bounds, { padding: [20, 20] });
      this.clearHotelMarkers();
      this.addHotelMarkers(this.mapInstance, provinceName);
    }
  }

  private clearHotelMarkers() {
    this.hotelLayerGroup.clearLayers();
  }

  private addHotelMarkers(map: L.Map, provinceName: string) {
    this.hotelLayerGroup.clearLayers(); // ✅ Xóa marker cũ
  
    const icons = {
      Luxury: L.icon({ iconUrl: 'assets/icons/hotel-luxury.png', iconSize: [24, 24] }),
      Grand: L.icon({ iconUrl: 'assets/icons/hotel-grand.png', iconSize: [24, 24] }),
      Holiday: L.icon({ iconUrl: 'assets/icons/hotel-holiday.png', iconSize: [24, 24] }),
      Standard: L.icon({ iconUrl: 'assets/icons/hotel-standard.png', iconSize: [24, 24] }),
    };
  
    const data = this.countryHotelData[provinceName];
    if (!data) return;
  
    const geoJsonLayer = this.layers[0] as L.GeoJSON;
    const geoLayers = geoJsonLayer.getLayers();
  
    const layer = geoLayers.find(l => {
      const featureLayer = l as L.Layer & { feature: any };
      return this.fixProvinceName(featureLayer.feature.properties.NAME_1) === provinceName;
    });
  
    if (!layer || !(layer as any).getBounds || !(layer as any).feature) return;
  
    const bounds = (layer as any).getBounds();
    const polygon = (layer as any).feature;
  
    Object.entries(data).forEach(([type, count]) => {
      const hotelCount = count as number;
      let added = 0;
      let attempts = 0;
  
      while (added < hotelCount && attempts < 100) {
        attempts++;
  
        const lat = bounds.getSouth() + Math.random() * (bounds.getNorth() - bounds.getSouth());
        const lng = bounds.getWest() + Math.random() * (bounds.getEast() - bounds.getWest());
  
        const pt = point([lng, lat]);
        if (booleanPointInPolygon(pt, polygon)) {
          const marker = L.marker([lat, lng], { icon: icons[type] });
          marker.bindTooltip(`${type} Hotel`, { direction: 'top' });
          this.hotelLayerGroup.addLayer(marker);
          added++;
        }
      }
    });
  
    this.hotelLayerGroup.addTo(map);
  }
  

  private fixProvinceName(rawName: string): string {
    const nameMap = {
      'AnGiang': 'An Giang',
      'BàRịaVũngTàu': 'Bà Rịa Vũng Tàu',
      'BắcGiang': 'Bắc Giang',
      'BắcKạn': 'Bắc Kạn',
      'BạcLiêu': 'Bạc Liêu',
      'BắcNinh': 'Bắc Ninh',
      'BếnTre': 'Bến Tre',
      'BìnhDương': 'Bình Dương',
      'BìnhĐịnh': 'Bình Định',
      'BìnhPhước': 'Bình Phước',
      'BìnhThuận': 'Bình Thuận',
      'CàMau': 'Cà Mau',
      'CầnThơ': 'Cần Thơ',
      'CaoBằng': 'Cao Bằng',
      'ĐàNẵng': 'Đà Nẵng',
      'ĐắkLắk': 'Đắk Lắk',
      'ĐắkNông': 'Đắk Nông',
      'ĐiệnBiên': 'Điện Biên',
      'ĐồngNai': 'Đồng Nai',
      'ĐồngTháp': 'Đồng Tháp',
      'GiaLai': 'Gia Lai',
      'HàGiang': 'Hà Giang',
      'HàNam': 'Hà Nam',
      'HàNội': 'Hà Nội',
      'HàTĩnh': 'Hà Tĩnh',
      'HảiDương': 'Hải Dương',
      'HảiPhòng': 'Hải Phòng',
      'HậuGiang': 'Hậu Giang',
      'HòaBình': 'Hòa Bình',
      'HưngYên': 'Hưng Yên',
      'KhánhHòa': 'Khánh Hòa',
      'KiênGiang': 'Kiên Giang',
      'KonTum': 'Kon Tum',
      'LaiChâu': 'Lai Châu',
      'LâmĐồng': 'Lâm Đồng',
      'LạngSơn': 'Lạng Sơn',
      'LàoCai': 'Lào Cai',
      'LongAn': 'Long An',
      'NamĐịnh': 'Nam Định',
      'NghệAn': 'Nghệ An',
      'NinhBình': 'Ninh Bình',
      'NinhThuận': 'Ninh Thuận',
      'PhúThọ': 'Phú Thọ',
      'PhúYên': 'Phú Yên',
      'QuảngBình': 'Quảng Bình',
      'QuảngNam': 'Quảng Nam',
      'QuảngNgãi': 'Quảng Ngãi',
      'QuảngNinh': 'Quảng Ninh',
      'QuảngTrị': 'Quảng Trị',
      'SócTrăng': 'Sóc Trăng',
      'SơnLa': 'Sơn La',
      'TâyNinh': 'Tây Ninh',
      'TháiBình': 'Thái Bình',
      'TháiNguyên': 'Thái Nguyên',
      'ThanhHóa': 'Thanh Hóa',
      'ThừaThiênHuế': 'Thừa Thiên Huế',
      'TiềnGiang': 'Tiền Giang',
      'TPHồChíMinh': 'TP Hồ Chí Minh',
      'TràVinh': 'Trà Vinh',
      'TuyênQuang': 'Tuyên Quang',
      'VĩnhLong': 'Vĩnh Long',
      'VĩnhPhúc': 'Vĩnh Phúc',
      'YênBái': 'Yên Bái',
    };
    return nameMap[rawName] || rawName;
  }

  

  ngOnDestroy(): void {
    this.alive = false;
  }
}
