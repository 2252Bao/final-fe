import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'ngx-room-card-list',
  templateUrl: './room-card-list.component.html',
  styleUrls: ['./room-card-list.component.scss'],
})
export class RoomCardListComponent implements OnInit {
  @Input() rooms: any[] = [];
  @Output() roomSelected = new EventEmitter<any>();

  selectedArea: string = 'Tất cả';
  selectedRoomType: string = '';
  selectedStatus: string = 'Tất cả';

  maxPriceDay = 0;
  filterPriceDayMin = 0;
  filterPriceDayMax = 0;

@Input() selectedRoomCode: string | null = null;

  readonly STATUS_MAP: Record<string, { label: string; color: string }> = {
    'Trống': { label: 'Trống', color: '#bdbdbd' },
    'Đang sử dụng': { label: 'Đang sử dụng', color: '#4caf50' },
    'Ngưng sử dụng': { label: 'Ngưng sử dụng', color: '#9e9e9e' },
    'Đang bảo trì': { label: 'Đang bảo trì', color: '#ff9800' },
    'Đang sửa chữa': { label: 'Đang sửa chữa', color: '#f44336' },
    'Đang dọn dẹp': { label: 'Đang dọn dẹp', color: '#2196f3' },
    'Chờ sửa chữa': { label: 'Chờ sửa chữa', color: '#9c27b0' },
    'Chờ dọn dẹp': { label: 'Chờ dọn dẹp', color: '#00bcd4' },
    'Chờ duyệt': { label: 'Chờ duyệt', color: '#03a9f4' },
    'Chưa gửi duyệt': { label: 'Chưa gửi duyệt', color: '#607d8b' },
    'Đã duyệt': { label: 'Đã duyệt', color: '#4caf50' },
    'Không duyệt': { label: 'Không duyệt', color: '#f44336' },
  };

  ngOnInit() {
    this.maxPriceDay = Math.max(...(this.rooms || []).map(r => r.listedPrice || 0));
    this.filterPriceDayMax = this.maxPriceDay;
  }

  get filteredRooms(): any[] {
    return this.rooms.filter(room =>
      (this.selectedArea === 'Tất cả' || room.areaName === this.selectedArea) &&
      (!this.selectedRoomType || room.roomTypeName === this.selectedRoomType) &&
      (this.selectedStatus === 'Tất cả' || room.roomStatus === this.selectedStatus) &&
      room.listedPrice >= this.filterPriceDayMin &&
      room.listedPrice <= this.filterPriceDayMax
    );
  }

  getFloors(): string[] {
    const unique = new Set(this.filteredRooms.map(r => r.areaName));
    return Array.from(unique);
  }

  getRoomsByFloor(floor: string): any[] {
    return this.filteredRooms.filter(r => r.areaName === floor);
  }

  getUniqueValues(field: string): string[] {
    return Array.from(new Set(this.rooms.map(r => r[field])));
  }

  getStatusColor(status: string): string {
    return this.STATUS_MAP[status]?.color || '#ccc';
  }

selectRoom(room: any): void {
  // Cập nhật theo object
  if (this.selectedRoomCode === room.roomCode) {
    this.roomSelected.emit(null);
  } else {
    this.roomSelected.emit(room);
  }
}

  getPriceChange(room: any): string {
    if (!room.originalPrice || !room.listedPrice) return '';
    const change = Math.round(((room.originalPrice - room.listedPrice) / room.originalPrice) * 100);
    if (change === 0) return '';
    return change > 0 ? `- ${change}%` : `+ ${Math.abs(change)}%`;
  }

  getPriceChangeClass(room: any): string {
    const diff = room.listedPrice - room.originalPrice;
    return diff < 0 ? 'discount' : diff > 0 ? 'increase' : '';
  }

  viewRoomTypeInfo(room: any): void {
    return; // nút "Xem hạng phòng" đã bị xóa nên không làm gì ở đây nữa
  }
}
