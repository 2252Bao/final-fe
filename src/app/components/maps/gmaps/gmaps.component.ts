import { Component, ViewChild, ElementRef, NgZone, AfterViewInit } from '@angular/core';
import { NbDialogRef } from '@nebular/theme';

@Component({
  selector: 'ngx-gmaps',
  templateUrl: './gmaps.component.html',
  styleUrls: ['./gmaps.component.scss'],
})
export class GmapsComponent implements AfterViewInit {
  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;
  @ViewChild('mapContainer') mapElement!: ElementRef;

  map!: google.maps.Map;
  marker!: google.maps.Marker;
  address = '';
  position = { lat: 21.0285, lng: 105.8542 };
  placeId = ''; // 👉 Thêm biến placeId

  constructor(
    private zone: NgZone,
    private dialogRef: NbDialogRef<GmapsComponent>
  ) {}

  ngAfterViewInit(): void {
    setTimeout(() => this.initMap(), 0);
  }

  initMap(): void {
    this.map = new google.maps.Map(this.mapElement.nativeElement, {
      center: this.position,
      zoom: 15,
    });

    this.marker = new google.maps.Marker({
      map: this.map,
      position: this.position,
      draggable: true,
    });

    this.marker.addListener('dragend', (e: google.maps.MapMouseEvent) => {
      if (e.latLng) {
        this.position = {
          lat: e.latLng.lat(),
          lng: e.latLng.lng(),
        };
        this.getAddressFromCoords(this.position);
      }
    });

    const searchBox = new google.maps.places.SearchBox(this.searchInput.nativeElement);
    searchBox.addListener('places_changed', () => {
      const places = searchBox.getPlaces();
      if (!places || places.length === 0) return;

      const place = places[0];
      if (place.geometry?.location) {
        this.position = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng(),
        };
        this.map.setCenter(this.position);
        this.marker.setPosition(this.position);
        this.getAddressFromPlace(place); // 👉 Dùng thông tin từ `place`
      }
    });
  }

  getCurrentLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        this.position = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        this.map.setCenter(this.position);
        this.marker.setPosition(this.position);
        this.getAddressFromCoords(this.position);
      });
    } else {
      alert('Trình duyệt không hỗ trợ định vị.');
    }
  }

  getAddressFromCoords(coords: { lat: number; lng: number }): void {
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location: coords }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        this.zone.run(() => {
          this.address = results[0].formatted_address;
          this.placeId = results[0].place_id || ''; // ✅ Lấy place_id
        });
      }
    });
  }

  getAddressFromPlace(place: google.maps.places.PlaceResult): void {
    this.zone.run(() => {
      this.address = place.formatted_address || '';
      this.placeId = place.place_id || '';
    });
  }

  confirmLocation(): void {
    this.dialogRef.close({
      address: this.address,
      latitude: this.position.lat,
      longitude: this.position.lng,
      placeId: this.placeId, // ✅ Trả về placeId
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
