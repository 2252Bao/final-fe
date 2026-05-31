import { Component } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { LocalDataSource } from 'ng2-smart-table';
import { SmartTableDatepickerRenderComponent } from '../../../branch_management/common/DateTimeTable/smart-table-datepicker-render.component';
import { SmartTableDatepickerComponent } from '../../../branch_management/common/DateTimeTable/smart-table-datepicker.component';
import { DateRangeFilterComponent } from '../../../branch_management/common/DateRangeFilter/date-range-filter.component';
import { PhotelApiService } from '../../../services/photels-api.service';
import Swal from 'sweetalert2';
import { NbToastrService } from '@nebular/theme';

@Component({
  selector: 'ngx-room-pricing',
  templateUrl: './room-pricing.component.html',
  styleUrls: ['./room-pricing.component.scss'],
})
export class RoomPricingComponent {
  priceTableSource = new LocalDataSource();
  roomTypeSource = new LocalDataSource();
  baseRoomTypes: any[] = [];
  allPriceRoomList: { [priceId: number]: any[] } = {};
  selectedPriceId: number | null = null;
pageSize = 10;
currentPage = 1;
totalItems = 0;
filterParams: any = {};
sortField = '';
sortDirection = '';

isLoading =false;

listAdd: any[] = [];   // Danh sách PriceList mới thêm
listEdit: any[] = [];  // Danh sách PriceList chỉnh sửa
loadPriceLists() {
  this.isLoading = true;
  const params: any = { page: this.currentPage, pageSize: this.pageSize, ...this.filterParams };
  if (this.sortField) { params.SortBy = this.sortField; params.SortDesc = this.sortDirection === 'desc'; }

  this.apiService.searchPriceList(params).subscribe({
    next: res => {
      const data = res?.data?.map(item => ({
        id: item.priceListCode,
        name: item.priceListName,
        startDate: item.startDate,
        endDate: item.endDate,
        createdDate: item.dateCreate,
        status: item.active ? 'applied' : 'inactive',
        note: item.note,
      })) || [];
      this.totalItems = res?.totalItems || data.length;
     this.priceTableSource.load(data).then(() => {
  this.isLoading = false;
  
  // 🔥 Auto select hàng đầu tiên
  if (data.length > 0) {
    this.selectedPriceId = data[0].id;
    this.roomTypeSource.load(this.allPriceRoomList[this.selectedPriceId] || []);
  }
});
      this.isLoading = false;
    },
    error: err => { console.error(err); this.isLoading = false; }
  });
}
ngOnInit(): void {
  this.loadPriceLists();
  this.priceTableSource.onChanged().subscribe(change => {
    if (change.action === 'filter') {
      this.filterParams = change.filter.filters.reduce((acc, curr) => { acc[curr.field] = curr.search; return acc; }, {});
      this.currentPage = 1;
      this.loadPriceLists();
    }
    if (change.action === 'sort') {
      const sort = change.sort?.[0];
      if (sort) {
        this.sortField = sort.field;
        this.sortDirection = sort.direction;
        this.loadPriceLists();
      }
    }
  });
}

  constructor(private sanitizer: DomSanitizer, private apiService: PhotelApiService,private toastrService: NbToastrService,) {
    
   

   
  }

  priceTableSettings = {
    actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động'},
    add: {
      confirmCreate: true,
      addButtonContent: '<i class="nb-plus"></i>',
      createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    edit: {
      confirmSave: true,
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    delete: {
      confirmDelete: true,
      deleteButtonContent: '<i class="nb-trash"></i>',
    },
    columns: {
      id: { title: 'ID', type: 'number', editable: false, addable: false },
      name: { title: 'Tên bảng giá', type: 'string' },
      createdDate: {
  title: 'Ngày tạo',
  type: 'string',
  editable: false,
  addable: false,
  valuePrepareFunction: (value: string) => {
    if (!value) return '';
    return value.substring(0, 10);   // 🔥 Lấy 10 ký tự đầu yyyy-MM-dd
  }
},
      // startDate: {
      //   title: 'Ngày bắt đầu',
      //   type: 'custom',
      //   renderComponent: SmartTableDatepickerRenderComponent,
      //   editor: { type: 'custom', component: SmartTableDatepickerComponent },
      //   filter: {
      //     type: 'custom',
      //     component: DateRangeFilterComponent,
      //   },
      //   filterFunction(cell: string, search: string): boolean {
      //     if (!search) return true;
      //     const [fromStr, toStr] = search.split('|');
      //     const from = new Date(fromStr);
      //     const to = new Date(toStr);
      //     const cellDate = new Date(cell);
      //     return cellDate >= from && cellDate <= to;
      //   },
      // },
      // endDate: {
      //   title: 'Ngày kết thúc',
      //   type: 'custom',
      //   renderComponent: SmartTableDatepickerRenderComponent,
      //   editor: { type: 'custom', component: SmartTableDatepickerComponent },
      //   filter: {
      //     type: 'custom',
      //     component: DateRangeFilterComponent,
      //   },
      //   filterFunction(cell: string, search: string): boolean {
      //     if (!search) return true;
      //     const [fromStr, toStr] = search.split('|');
      //     const from = new Date(fromStr);
      //     const to = new Date(toStr);
      //     const cellDate = new Date(cell);
      //     return cellDate >= from && cellDate <= to;
      //   },
      // },
      status: {
        title: 'Trạng thái',
        addable: false,
        type: 'html',
        sanitize: false,
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: [
              { value: 'applied', title: 'Đang áp dụng' },
              { value: 'inactive', title: 'Không áp dụng' },
            ],
          },
        },
        editor: {
          type: 'list',
          config: {
            list: [
              { value: 'applied', title: 'Đang áp dụng' },
              { value: 'inactive', title: 'Không áp dụng' },
            ],
          },
        },
        valuePrepareFunction: (value: string) => {
          const map = {
            applied: { label: 'Đang áp dụng', color: '#4caf50' },
            inactive: { label: 'Không áp dụng', color: '#9e9e9e' },
          };
          const { label, color } = map[value] || { label: value, color: '#000' };
          return this.sanitizer.bypassSecurityTrustHtml(
            `<div style="background:${color};color:white;padding:6px;border-radius:6px;text-align:center;">${label}</div>`
          );
        },
      },
    },
  };
roomPageSize = 10;
roomCurrentPage = 1;
roomTotalItems = 0;
roomPrevPage() {
  if (this.roomCurrentPage > 1) {
    this.roomCurrentPage--;
    this.loadRoomTypes();  // Gọi hàm load dữ liệu RoomType
  }
}
roomNextPage() {
  if (this.roomCurrentPage < this.roomTotalPages) {
    this.roomCurrentPage++;
    this.loadRoomTypes();  // Gọi hàm load dữ liệu RoomType
  }
}


get roomTotalPages() {
  return Math.ceil(this.roomTotalItems / this.roomPageSize);
}

get roomPageList() {
  return Array.from({ length: this.roomTotalPages }, (_, i) => i + 1);
}

loadRoomTypes() {
  if (!this.selectedPriceId) return;
  const data = this.allPriceRoomList[this.selectedPriceId] || [];
  this.roomTotalItems = data.length;
  const start = (this.roomCurrentPage - 1) * this.roomPageSize;
  const pagedData = data.slice(start, start + this.roomPageSize);
  this.roomTypeSource.load(pagedData);
}
onChangeRoomPerPage(value: number) {
  this.roomPageSize = value;
  this.roomCurrentPage = 1;
  this.loadRoomTypes();
}

onChangeRoomPage(page: number) {
  this.roomCurrentPage = page;
  this.loadRoomTypes();
}


async onPriceEdit(event) {
  const updatedItem = {
    id: event.newData.id,
    name: event.newData.name,
    startDate: event.newData.startDate,
    endDate: event.newData.endDate,
    status: event.newData.status,
    createdDate: event.newData.createdDate,
    note: event.newData.note || '',
  };

  try {
    const data = await this.priceTableSource.getAll();

    const appliedCount = data.filter(item => item.status === 'applied').length;
    const isCurrentApplied = data.some(item => item.id === updatedItem.id && item.status === 'applied');

    if (isCurrentApplied && appliedCount === 1 && updatedItem.status !== 'applied') {
      this.toastrService.warning('Không thể chỉnh trạng thái duy nhất đang áp dụng về "inactive".', 'Cảnh báo', {
        duration: 3000,
      });
      event.confirm.reject();
      return;
    }

    // Nếu status mới là 'applied', set tất cả item khác về 'inactive'
    if (updatedItem.status === 'applied') {
      data.forEach(item => {
        if (item.id !== updatedItem.id) item.status = 'inactive';
      });
      this.priceTableSource.load(data);

      // Cập nhật trong listAdd và listEdit
      this.listAdd.forEach(item => {
        if (item.id !== updatedItem.id) item.status = 'inactive';
      });
      this.listEdit.forEach(item => {
        if (item.id !== updatedItem.id) item.status = 'inactive';
      });
    }

    // Cập nhật listEdit hoặc listAdd
    const indexInAdd = this.listAdd.findIndex(item => item.id === updatedItem.id);
    if (indexInAdd !== -1) {
      this.listAdd[indexInAdd] = updatedItem;
    } else {
      const indexInEdit = this.listEdit.findIndex(item => item.id === updatedItem.id);
      if (indexInEdit !== -1) {
        this.listEdit[indexInEdit] = updatedItem;
      } else {
        this.listEdit.push(updatedItem);
      }
    }

    event.confirm.resolve(updatedItem);  // Xác nhận cập nhật
  } catch (err) {
    console.error('Lỗi trong onPriceEdit:', err);
    this.toastrService.danger('Có lỗi xảy ra khi cập nhật.', 'Lỗi', { duration: 3000 });
    event.confirm.reject();
  }
}


onChangePage(page: number) { this.currentPage = page; this.loadPriceLists(); }
onChangePerPage(value: number) { this.pageSize = value; this.currentPage = 1; this.loadPriceLists(); }

onPriceCreate(event) {
  const now = new Date();
  const code = `PL${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}`;
  const newItem = {
    id: code,
    name: event.newData.name,
    startDate: event.newData.startDate || now,
    endDate: event.newData.endDate || now,
    status: "inactive",
    note: event.newData.note || '',
  };

   if (newItem.status === 'applied') {
    // 🔥 Set các item khác về 'inactive' trong listAdd, listEdit và bảng priceTableSource
    this.listAdd.forEach(item => item.status = 'inactive');
    this.listEdit.forEach(item => item.status = 'inactive');

    this.priceTableSource.getAll().then(data => {
      data.forEach(item => {
        if (item.id !== newItem.id) {
          item.status = 'inactive';
        }
      });
      this.priceTableSource.load(data);
    });
  }

  this.listAdd.push(newItem);
  event.confirm.resolve(newItem);   // Cập nhật table hiển thị
  this.priceTableSource.getAll().then(data => {
  if (data.length > 0) {
    this.selectedPriceId = data[0].id;
    this.roomTypeSource.load(this.allPriceRoomList[this.selectedPriceId] || []);
  }
});
  
}



  onPriceDelete(event): void {
    if (confirm('Bạn có chắc muốn xóa bảng giá này?')) {
      event.confirm.resolve();
      this.roomTypeSource.load([]);
    } else {
      event.confirm.reject();
    }
  }

onPriceRowSelect(event): void {
  this.selectedPriceId = event.data.id;

  // Gọi API lấy PriceListDetail theo PriceListCode
  this.apiService.searchPriceListDetail({ PriceListCode: this.selectedPriceId }).subscribe({
    next: res => {
      const data = res?.data?.map(item => ({
        priceListDetailCode: item.priceListDetailCode,
        priceListCode:item.priceListCode,
        roomTypeCode: item.roomTypeCode,
        id: item.roomTypeCode,
        name: item.roomTypeName,
        listedPrice: item.price,
        extendAdultPrice: item.extendAdultPrice || 0,
        extendChildrenPrice: item.extendChildrenPrice || 0,
        originalPrice: item.originalPrice
      })) || [];

      // 🔥 Lưu dữ liệu vào allPriceRoomList để sử dụng phân trang custom
      this.allPriceRoomList[this.selectedPriceId] = data;

      // 🔥 Cập nhật roomTotalItems
      this.roomTotalItems = data.length;

      // 🔥 Reset roomCurrentPage về 1
      this.roomCurrentPage = 1;

      // 🔥 Gọi loadRoomTypes để áp dụng phân trang
      this.loadRoomTypes();
    },
    error: err => {
      console.error('Lỗi khi lấy chi tiết bảng giá:', err);
      this.roomTypeSource.load([]);
    }
  });
}


  roomTypeTableSettings = {
    pager: { display: false },
    actions: { add: false, delete: false, edit: true, position: 'right', columnTitle: 'Hành động'},
    edit: {
      confirmSave: true,
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    columns: {
      id: { title: 'ID', type: 'number', editable: false },
      name: { title: 'Tên hạng phòng', type: 'string', editable: false },
      originalPrice: {
        title: 'Giá gốc',
        type: 'number',
        editable: false,
        valuePrepareFunction: (value: number) => `${value.toLocaleString('vi-VN')} đ`,
      },
      listedPrice: {
        title: 'Giá niêm yết',
        type: 'number',
        valuePrepareFunction: (value: number) => `${value.toLocaleString('vi-VN')} đ`,
      },
       extendAdultPrice: {
      title: 'Phụ thu người lớn',
      type: 'number',
      valuePrepareFunction: (value: number) => `${value?.toLocaleString('vi-VN')} đ`,
      editor: { type: 'number' }
    },
    // 🔥 Thêm giá phụ thu trẻ em
    extendChildrenPrice: {
      title: 'Phụ thu trẻ em',
      type: 'number',
      valuePrepareFunction: (value: number) => `${value?.toLocaleString('vi-VN')} đ`,
      editor: { type: 'number' }
    }
    },
  };

 onRoomTypeEdit(event) {
  const updated = event.newData;
  if (this.selectedPriceId && this.allPriceRoomList[this.selectedPriceId]) {
    const list = this.allPriceRoomList[this.selectedPriceId];
    const idx = list.findIndex(r => r.id === updated.id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updated };
    }
  }

  // Thêm vào listRoomEdit
  const index = this.listRoomEdit.findIndex(x => x.id === updated.id && x.priceListId === this.selectedPriceId);
  if (index !== -1) this.listRoomEdit[index] = updated;
  else this.listRoomEdit.push({ ...updated, priceListId: this.selectedPriceId });

  event.confirm.resolve(updated);
}


async savePriceTable() {
  if (this.listAdd.length === 0 && this.listEdit.length === 0) {
    this.toastrService.warning('Không có dữ liệu mới hoặc sửa để lưu.', 'Thông báo');
    return;
  }
  const listAddIds = this.listAdd.map(item => item.id);
  const listEditIds = this.listEdit.map(item => item.id);
  const allIds = [...listAddIds, ...listEditIds];
  const confirmMsg = `Bạn có chắc chắn muốn lưu các bảng giá sau?<br><b>${allIds.join(', ')}</b>`;

  const result = await Swal.fire({
    title: 'Xác nhận lưu dữ liệu bảng giá',
    html: confirmMsg,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy'
  });

  if (!result.isConfirmed) {
    this.toastrService.info('Đã hủy lưu dữ liệu bảng giá!', 'Thông báo');
    return;
  }
  
  const createCalls = this.listAdd.map(item => {
    const data = {
      priceListCode: item.id,
      priceListName: item.name,
      startDate: item.startDate,
      endDate: item.endDate,
      active: false,
      inspected: 'A',
      createUserCode: 'admin',
      modifyUserCode: 'admin',
      dateCreate: item.createdDate,
      dateModify: new Date(),
      note: item.note || '',
    };
    return this.apiService.createPriceList(data).toPromise();
  });

  const updateCalls = this.listEdit.map(item => {
    console.log(item)
    const data = {
      priceListCode: item.id,
      priceListName: item.name,
      startDate: item.startDate,
      endDate: item.endDate,
      active: item.status === 'applied',
      inspected: 'A',
      createUserCode: 'admin',
      modifyUserCode: 'admin',
      dateCreate: item.createdDate,
      dateModify: new Date(),
      note: item.note || '',
    };
     console.log("DATA",data)
    return this.apiService.updatePriceList(item.id, data).toPromise();
  });

  try {
    await Promise.all([...createCalls, ...updateCalls]);
     this.toastrService.success('Dữ liệu đã được lưu thành công!', 'Thông báo', {
    duration: 3000,
  
  });
    this.listAdd = [];
    this.listEdit = [];
    this.loadPriceLists();  // Refresh dữ liệu
  } catch (err) {
    console.error('Lỗi khi lưu:', err);
    this.toastrService.danger('Có lỗi xảy ra khi lưu dữ liệu.', 'Lỗi', {
    duration: 3000,
  
  });
  }
}
listRoomEdit =[]

async saveRoomTypeTable() {
  if (!this.selectedPriceId || this.listRoomEdit.length === 0) {
    this.toastrService.warning('Không có dữ liệu chỉnh sửa hạng phòng để lưu.', 'Thông báo');
    return;
  }
const roomEditIds = this.listRoomEdit.map(item => item.id);
  const confirmMsg = `Bạn có chắc chắn muốn lưu chi tiết hạng phòng sau?<br><b>${roomEditIds.join(', ')}</b>`;

  const result = await Swal.fire({
    title: 'Xác nhận lưu dữ liệu hạng phòng',
    html: confirmMsg,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy'
  });

  if (!result.isConfirmed) {
    this.toastrService.info('Đã hủy lưu dữ liệu hạng phòng!', 'Thông báo');
    return;
  }
const updateCalls = this.listRoomEdit.map(item =>
  this.apiService.updatePriceListDetail(item.priceListDetailCode, {
    priceListDetailCode: item.priceListDetailCode,                // 🔥 Nếu muốn truyền mã chi tiết
    priceListCode: item.priceListCode,             // 🔥 Mã bảng giá
    roomTypeCode: item.roomTypeCode,                       // 🔥 Mã loại phòng
    roomTypeName: item.name,                     // 🔥 Tên loại phòng
    price: item.listedPrice,                     // 🔥 Giá niêm yết
    originalPrice: item.originalPrice,           // 🔥 Giá gốc
    extendAdultPrice: item.extendAdultPrice || 0,// 🔥 Phụ thu người lớn
    extendChildrenPrice: item.extendChildrenPrice || 0,// 🔥 Phụ thu trẻ em
    // Các trường khác nếu có...
  }).toPromise()
);


  try {
    await Promise.all(updateCalls);
    this.toastrService.success('Dữ liệu đã được lưu thành công!', 'Thông báo', {
    duration: 3000,
   
  });
    this.listRoomEdit = [];
   
  } catch (err) {
    this.toastrService.danger('Có lỗi xảy ra khi lưu dữ liệu.', 'Lỗi', {
    duration: 3000,

  });
    alert('Có lỗi khi lưu dữ liệu.');
  }
}


// Getter tính tổng số trang
get totalPages(): number {
  return Math.ceil(this.totalItems / this.pageSize);
}

// Getter tạo danh sách số trang
get pageList(): number[] {
  return Array.from({ length: this.totalPages }, (_, i) => i + 1);
}

// Hàm đổi trang (sử dụng trong HTML)


// Hàm về trang trước
prevPage() {
  if (this.currentPage > 1) {
    this.currentPage--;
    this.loadPriceLists();
  }
}

// Hàm sang trang sau
nextPage() {
  if (this.currentPage < this.totalPages) {
    this.currentPage++;
    this.loadPriceLists();
  }
}

}


