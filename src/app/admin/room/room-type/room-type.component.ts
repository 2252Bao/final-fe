import { Component } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { MoneyFilterComponent } from '../../../branch_management/common/MoneyFilter/money-filter.component';
import { PhotelApiService } from '../../../services/photels-api.service';
import { da } from 'date-fns/locale';

@Component({
  selector: 'ngx-room-type',
  templateUrl: './room-type.component.html',
  styleUrls: ['./room-type.component.scss'],
})
export class RoomTypeComponent {
  source: LocalDataSource = new LocalDataSource();
  selectedRowData: any;

isLoading = false;
pageSize = 10;
currentPage = 1;
totalItems = 0;
sortField: string = 'DateCreate';
sortDirection: string = 'desc';
filterParams: any = {};
get totalPages() { return Math.ceil(this.totalItems / this.pageSize); }
get pageList() { return Array.from({ length: this.totalPages }, (_, i) => i + 1); }
  constructor(private router: Router, private sanitizer: DomSanitizer,  private apiService: PhotelApiService,) {
   
  }

  getRandomAmenities(list: string[]): string {
    const shuffled = [...list].sort(() => 0.5 - Math.random());
    const count = Math.floor(Math.random() * 4) + 2;
    return shuffled.slice(0, count).join('\n');
  }
loadRoomTypes() {
  this.isLoading = true;
  const params = { page: this.currentPage, pageSize: this.pageSize, ...this.filterParams, SortBy: this.sortField, SortDesc: this.sortDirection === 'desc' };
  this.apiService.searchRoomTypeSummary(params).subscribe({
    next: res => {
      const data = res?.data?.map(item => ({
        id: item.roomTypeCode,
        name: item.roomTypeName,
        area: item.area,
        originalPrice: item.originalPrice,
        listedPrice: item.price,
        isActive: item.active,
        amenities: (item.facilities || []).join('\n')
      })) || [];
      this.totalItems = res?.totalItems || data.length;
      console.log("Vaioh",data)
      this.source.load(data).then(() => this.selectedRowData = data[0] || null);
      this.isLoading = false;
    },
    error: err => {
      console.error(err); this.isLoading = false;
    }
  });
}
mapFieldForSort(field: string): string {
  switch (field) {
    case 'code': return 'RoomTypeCode';
    case 'name': return 'RoomTypeName';
    case 'area': return 'Area';
    case 'originalPrice': return 'OriginalPrice';
    case 'listedPrice': return 'Price';
    case 'isActive': return 'Active';
    default: return 'DateCreate';
  }
}

ngOnInit() {
  this.loadRoomTypes();
  this.source.onChanged().subscribe(change => {
    if (change.action === 'filter') {
      this.filterParams = {};
      change.filter.filters.forEach(filter => {
        if (filter.field === 'originalPrice') {
          const [min, max] = (filter.search || '').split('|').map(Number);
          if (!isNaN(min)) this.filterParams.OriginalPriceMin = min;
          if (!isNaN(max)) this.filterParams.OriginalPriceMax = max;
        } else if (filter.field === 'listedPrice') {
          const [min, max] = (filter.search || '').split('|').map(Number);
          if (!isNaN(min)) this.filterParams.PriceMin = min;
          if (!isNaN(max)) this.filterParams.PriceMax = max;
        } else {
          this.filterParams[filter.field] = filter.search;
        }
      });
      this.currentPage = 1; this.loadRoomTypes();
    }
    if (change.action === 'sort') {
      const sort = change.sort?.[0];
      if (sort) {
        this.sortField = this.mapFieldForSort(sort.field);
        this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
        this.loadRoomTypes();
      }
    }
  });
}
onChangePerPage(value: number) { this.pageSize = value; this.currentPage = 1; this.loadRoomTypes(); }
onChangePage(page: number) { this.currentPage = page; this.loadRoomTypes(); }
prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadRoomTypes(); } }
nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadRoomTypes(); } }
  settings = {
    actions: false,
    pager: { display: true, perPage: 20 },
    columns: {
      id: { title: 'Mã hạng phòng', type: 'number' },
      name: { title: 'Tên hạng phòng', type: 'string' },
      roomCount: { title: 'Số lượng phòng', type: 'number', sort: true },
      area: { title: 'Diện tích (m²)', type: 'number' },

      originalPrice: {
        title: 'Giá niêm gốc',
        type: 'number',
        filter: {
          type: 'custom',
          component: MoneyFilterComponent,
          config: { max: 2000000 },
        },
        filterFunction: (cell: number, search: string): boolean => {
          if (!search) return true;
          const [minStr, maxStr] = search.split('|');
          const min = parseInt(minStr, 10);
          const max = parseInt(maxStr, 10);
          if (isNaN(min) || isNaN(max)) return true;
          return cell >= min && cell <= max;
        },
        valuePrepareFunction: (value: number) =>
          `${value.toLocaleString('vi-VN')} đ`,
      },

      listedPrice: {
        title: 'Giá niêm yết',
        type: 'number',
        filter: {
          type: 'custom',
          component: MoneyFilterComponent,
          config: { max: 3000000 },
        },
        filterFunction: (cell: number, search: string): boolean => {
          if (!search) return true;
          const [minStr, maxStr] = search.split('|');
          const min = parseInt(minStr, 10);
          const max = parseInt(maxStr, 10);
          if (isNaN(min) || isNaN(max)) return true;
          return cell >= min && cell <= max;
        },
        valuePrepareFunction: (value: number) =>
          `${value.toLocaleString('vi-VN')} đ`,
      },

      amenities: {
        title: 'Tiện nghi',
        type: 'html',
        valuePrepareFunction: (value: string) =>
          this.sanitizer.bypassSecurityTrustHtml(
            `<div style="white-space: pre-line;">${value}</div>`
          ),
        sanitize: false,
      },

      isActive: {
        title: 'Trạng thái hoạt động',
        type: 'html',
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: [
              { value: true, title: 'Hoạt động' },
              { value: false, title: 'Ngừng hoạt động' },
            ],
          },
        },
        valuePrepareFunction: (value: boolean) => {
          const color = value ? '#4caf50' : '#f44336';
          const label = value ? 'Hoạt động' : 'Ngừng hoạt động';
          return this.sanitizer.bypassSecurityTrustHtml(
            `<div style="background:${color};color:white;padding:6px;border-radius:6px;text-align:center;">${label}</div>`
          );
        },
        sanitize: false,
      },

      // approvalStatus: {
      //   title: 'Trạng thái duyệt',
      //   type: 'html',
      //   filter: {
      //     type: 'list',
      //     config: {
      //       selectText: 'Tất cả',
      //       list: [
      //         { value: 'approved', title: 'Đã duyệt' },
      //         { value: 'rejected', title: 'Trả về' },
      //         { value: 'pending', title: 'Chờ duyệt' },
      //       ],
      //     },
      //   },
      //   valuePrepareFunction: (value: string) => {
      //     const map = {
      //       approved: { label: 'Đã duyệt', color: '#4caf50' },
      //       rejected: { label: 'Trả về', color: '#f44336' },
      //       pending: { label: 'Chờ duyệt', color: '#9e9e9e' },
      //     };
      //     const { label, color } = map[value] || { label: value, color: '#000' };
      //     return this.sanitizer.bypassSecurityTrustHtml(
      //       `<div style="background:${color};color:white;padding:6px;border-radius:6px;text-align:center;">${label}</div>`
      //     );
      //   },
      //   sanitize: false,
      // },
    },
  };

  onRowSelect(event: any): void {
    this.selectedRowData = event.data;
  }

 onView(): void {
  if (this.selectedRowData) {
    const id = this.selectedRowData.id; // Hoặc selectedRowData.RoomTypeCode nếu dữ liệu gốc
    this.router.navigate([`/admin/room/roomtypeinfo/view/${id}`]);
  } else {
    console.warn('Chưa chọn dòng nào!');
  }
}



    onAdd(): void {
      this.router.navigate(['/admin/room/roomtypeinfo/add']);
    if (this.selectedRowData) {
      
    } else {
      console.warn('Chưa chọn dòng nào!');
    }
  }


onEdit(): void {
  if (this.selectedRowData) {
    const id = this.selectedRowData.id; // Hoặc selectedRowData.RoomTypeCode
    this.router.navigate([`/admin/room/roomtypeinfo/edit/${id}`]);
  } else {
    console.warn('Chưa chọn dòng nào!');
  }
}


  onDeleteConfirm(event): void {
    if (window.confirm('Bạn có chắc chắn muốn xóa?')) {
      event.confirm.resolve();
    } else {
      event.confirm.reject();
    }
  }
}
