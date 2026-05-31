import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService, NbDialogService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';
import Swal from 'sweetalert2';

import { PhotelApiService, RoomType, Area } from '../../../services/photels-api.service';
import { AuthAdminService } from '../../../admin/login-admin/auth-admin.service';
import { Router } from '@angular/router';

@Component({
  selector: 'ngx-room-list',
  templateUrl: './room-list.component.html',
})
export class RoomMListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
roomTypes: { value: string, title: string }[] = [];
areas: { value: string, title: string }[] = [];

  listAdd: any[] = [];
  listEdit: any[] = [];
  selectedRoom: any = null;
  hasSelectedRoom = false;
  isCardView = false;
  isLoading = false;
  totalItems = 0;
  currentPage = 1;
  pageSize = 10;
  sortField = 'dateCreate';
  sortDirection = 'desc';
  filterParams: any = {};
  priceListCode: string = '';
  rooms: any[] = [];

  get totalPages() { return Math.ceil(this.totalItems / this.pageSize); }
settings: any = {
  actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Actions' },
  
  add: {
    confirmCreate: true,
    addButtonContent: '<i class="nb-plus"></i>',
    createButtonContent: '<i class="nb-checkmark"></i>',
    cancelButtonContent: '<i class="nb-close"></i>'
  },
  edit: {
    confirmSave: true,
    editButtonContent: '<i class="nb-edit"></i>',
    saveButtonContent: '<i class="nb-checkmark"></i>',
    cancelButtonContent: '<i class="nb-close"></i>'
  },
pager: {
  display: true,
  perPage: 10 // 👈 số dòng mỗi trang, bạn có thể chỉnh tùy ý: 5, 10, 20, 50,...
},
  columns: {
    roomCode: { title: 'Mã phòng', type: 'string', editable: false, addable: false },
    roomName: { title: 'Tên phòng', type: 'string', filter: true },

    // Hạng phòng (list)
    roomTypeCode: {
      title: 'Hạng phòng', type: 'list',
      filter: { type: 'list', config: { list: this.roomTypes } },
      editor: { type: 'list', config: { list: this.roomTypes } },
      valuePrepareFunction: (cell, row) => {
        const rt = this.roomTypes.find(r => r.value === row.roomTypeCode);
        return rt ? rt.title : row.roomTypeCode;
      }
    },

    // Khu vực (list)
   areaCode: { // 👈 Đổi từ branchCode thành areaCode
      title: 'Khu vực', type: 'list',
      filter: { type: 'list', config: { list: this.areas } },
      editor: { type: 'list', config: { list: this.areas } },
      valuePrepareFunction: (cell, row) => {
        const area = this.areas.find(a => a.value === row.areaCode);
        return area ? area.title : row.areaCode;
      }
    },


    // 🔥 Trạng thái phòng (custom màu đẹp)
roomStatus: {
  title: 'Trạng thái phòng', type: 'html',
  addable: false,
  editable: false,  // 🔥 Không cho edit luôn
  filter: {
    type: 'list',
    config: {
      list: [
        { value: 'Trống', title: 'Trống' },
        { value: 'Đang sử dụng', title: 'Đang sử dụng' },
        { value: 'Ngưng sử dụng', title: 'Ngưng sử dụng' },
        { value: 'Đang bảo trì', title: 'Đang bảo trì' },
        { value: 'Đang sửa chữa', title: 'Đang sửa chữa' },
        { value: 'Đang dọn dẹp', title: 'Đang dọn dẹp' },
        { value: 'Chờ sửa chữa', title: 'Chờ sửa chữa' },
        { value: 'Chờ dọn dẹp', title: 'Chờ dọn dẹp' },
        { value: 'Chờ duyệt', title: 'Chờ duyệt' },       // 🔥 Thêm mới
        { value: 'Chưa gửi duyệt', title: 'Chưa gửi duyệt' }, // 🔥 Thêm mới
       
        { value: 'Không duyệt', title: 'Không duyệt' }    // 🔥 Thêm mới
      ]
    }
  },
  valuePrepareFunction: (cell) => {
    const statusMap = {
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
      'Không duyệt': { label: 'Không duyệt', color: '#f44336' }
    };
    const item = statusMap[cell] || { label: cell, color: '#607d8b' };
    return this.sanitizer.bypassSecurityTrustHtml(
      `<div style="background:${item.color};color:white;padding:6px;border-radius:4px;text-align:center;">${item.label}</div>`
    );
  }
}
,

    // 🔥 Hoạt động (custom màu đẹp)
active: {
  title: 'Hoạt động', type: 'html',
      //  editable: false,   // 🔒 Không cho edit
      addable: false,    // 🔒 Không cho add
  filter: {
    type: 'list',
    config: { list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngưng hoạt động' }] }
  },
  editor: {
    type: 'list',
    config: { list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngưng hoạt động' }] }
  },
  valuePrepareFunction: (v) => {
    // 🔥 Xử lý v có thể là boolean hoặc string "true"/"false"
    const isActive = v === true || v === 'true';
    const label = isActive ? 'Hoạt động' : 'Ngưng hoạt động';
    const color = isActive ? '#4caf50' : '#f44336';
    return this.sanitizer.bypassSecurityTrustHtml(
      `<div style="background:${color};color:white;padding:6px;border-radius:4px;text-align:center;">${label}</div>`
    );
  }
},

    priceOrigin: { title: 'Giá gốc', type: 'number', editable: false, addable: false, filter: false, valuePrepareFunction: v => `${v?.toLocaleString('vi-VN')} đ` },
    priceList: { title: 'Giá niêm yết', type: 'number', editable: false, addable: false, filter: false, valuePrepareFunction: v => `${v?.toLocaleString('vi-VN')} đ` },
    area: { title: 'Diện tích (m²)', type: 'number', editable: false, addable: false },
    standardCapacity: { title: 'Sức chứa chuẩn', type: 'number', editable: false, addable: false },
    maxCapacity: { title: 'Sức chứa tối đa', type: 'number', editable: false, addable: false }
  }
};




  constructor(  private router: Router,  private toastrService: NbToastrService,private api: PhotelApiService, private auth: AuthAdminService, private toastr: NbToastrService, private sanitizer: DomSanitizer, private dialog: NbDialogService) {}

 async ngOnInit() {
  const priceRes = await this.api.searchPriceList({ active: true, page: 1, pageSize: 1 }).toPromise();
  this.priceListCode = priceRes?.data?.[0]?.priceListCode || '';
  this.loadRoomTypes();
  this.loadAreas();

  const currentUrl = window.location.href;
  this.isAdminPage = currentUrl.includes('/admin/room/roomlist'); // 🔥 Admin page
  this.isApprovalPage = currentUrl.includes('/admin/room/roomapproval'); // 🔥 Approval page

  if (this.isAdminPage || this.isApprovalPage) {
    this.addBranchNameColumn();
  }

  this.loadRooms(); // 🔥 Load lần đầu
  this.source.onChanged().subscribe(change => {
    if (change.action === 'filter') {
      this.applyFilters(change.filter.filters);
      this.currentPage = 1;
      this.loadRooms();
    }
    if (change.action === 'sort') {
      const s = change.sort?.[0];
      if (s) {
        this.sortField = s.field;
        this.sortDirection = s.direction;
        this.loadRooms();
      }
    }
  });
}
isApprovalPage = false;
onRoomSelected(room: any) {
  console.log("HELLLLOEM",room)
  this.selectedRoom = room;
  this.hasSelectedRoom = !!this.selectedRoom;
  console.log(this.selectedRoom)
}

isAdminPage = false;
addBranchNameColumn() {
  // 🔥 Lấy dữ liệu hiện
  //  tại từ source
  this.isAdminPage= true;
  this.source.getAll().then(data => {
    // 🔥 Tạo cấu hình settings hoàn toàn mới
    this.settings = {
      columns: {
        branchCode: { 
          title: 'Mã chi nhánh', 
          type: 'string', 
          editable: false, 
          addable: false, 
          filter: true 
        },
        branchName: { 
          title: 'Tên chi nhánh', 
          type: 'string', 
          editable: false, 
          addable: false, 
          filter: true 
        },
        ...this.settings.columns  // 👈 Giữ các cột khác
      },
      pager: { display: false },

      // 🔥 Tắt hoàn toàn actions, add, edit, delete
      actions: false,
      add: false,
      edit: false,
      delete: false
    };

    // 🔥 Reset data source với cấu hình mới
    this.source = new LocalDataSource(data);
  });
}






loadRoomTypes() {
  this.api.searchRoomType({ active: true }).subscribe({
    next: res => {
      const list = (res.data || []).map(rt => ({
        value: rt.roomType?.roomTypeCode,
        title: rt.roomType?.roomTypeName
      })).sort((a, b) => a.title.localeCompare(b.title));
      this.roomTypes = list; // Cập nhật lại kiểu dữ liệu chuẩn
      this.updateDropdown('roomTypeCode', list);
    }
  });
}


loadAreas() {
  this.api.searchArea({ active: true }).subscribe({
    next: res => {
      const list = (res.data || []).map(a => ({
        value: a.areaCode,
        title: a.areaName
      })).sort((a, b) => a.title.localeCompare(b.title));
      this.areas = list; // Cập nhật list areas đúng chuẩn areaCode

      // 🔥 Update dropdown filter và editor trong smart-table với areaCode
      this.updateDropdown('areaCode', list); // 👈 Đổi từ 'branchCode' sang 'areaCode'
    },
    error: err => {
      this.toastr.danger('Lỗi tải danh sách khu vực!', 'Lỗi');
    }
  });
}


  updateDropdown(columnKey: string, list: any[]) {
    this.settings.columns[columnKey].filter.config.list = list;
    this.settings.columns[columnKey].editor.config.list = list;
    this.settings = { ...this.settings };
  }
loadRooms() {
  this.isLoading = true;

  const params: any = {
    page: this.currentPage,
    pageSize: this.pageSize,
    sortBy: this.sortField,
    sortDesc: this.sortDirection === 'desc',
    ...this.filterParams
  };

  // 👇 Nếu KHÔNG phải admin hoặc approval, thì lọc theo branchCode
  if (!this.isAdminPage && !this.isApprovalPage) {
    params.branchCode = this.auth.getUserData()?.branchCode || '';
  }

  // 👇 Nếu là trang duyệt, chỉ lấy phòng "Chờ duyệt"
  if (this.isApprovalPage) {
    console.log(this.isApprovalPage)
    params.roomStatus = 'Chờ duyệt';
  }

  this.api.searchRoom(params).subscribe({
    next: res => {
      const data = (res?.data || []).map(item => ({
        ...item,
        priceOrigin: item.originalPrice,
        priceList: item.listedPrice,
        standardCapacity: item.sPeople,
        maxCapacity: item.mPeople,
        areaCode: item.areaCode || '',
        branchCode: item.branchCode || '',
        roomTypeCode: item.roomTypeCode || '',
        active: item.active === true || item.active === 'true'
      }));
      this.source.load(data);
      this.rooms = data;
      this.totalItems = res?.totalItems || 0;
      this.isLoading = false;
    },
    error: err => {
      this.toastr.danger('Lỗi tải dữ liệu!', 'Lỗi');
      this.isLoading = false;
    }
  });
}





  applyFilters(filters: any[]) { this.filterParams = {}; filters.forEach(f => { this.filterParams[f.field] = f.search; }); }

async onCreateConfirm(event: any) {
  const newData = event.newData;
  if (!newData.roomName || !newData.roomTypeCode) {
    this.toastr.warning('Nhập tên và chọn hạng phòng!', 'Cảnh báo');
    event.confirm.reject();
    return;
  }
  const detail = await this.loadPriceDetail(newData.roomTypeCode);
  const now = new Date();
  const userCode = this.auth.getUserData()?.userCode || 'admin';

  const roomData = {
    roomCode: `RM${Date.now()}`,
    areaCode: newData.areaCode || (this.areas[0]?.value ?? 'DEFAULT'),
    roomTypeCode: newData.roomTypeCode,
    roomName: newData.roomName,
    roomStatus: 'Chưa gửi duyệt',  // 🔥 Mặc định trạng thái mới tạo
    active: false,
    createUserCode: userCode,
    modifyUserCode: userCode,
    dateCreate: now,
    dateModify: now,
    inspected: newData.inspected ?? 'N',
    note: newData.note ?? '',
    reason: newData.reason ?? '',
    changeDetail: newData.changeDetail ?? '',
    ...detail
  };

  event.confirm.resolve(roomData);
  this.listAdd.push(roomData);
}
toggleRoomActive() {
  if (!this.selectedRoom) {
    this.toastr.warning('Chưa chọn phòng!', 'Cảnh báo');
    return;
  }

  const userCode = this.auth.getUserData()?.userCode || 'admin';
  const updatedStatus = !(this.selectedRoom.active === true || this.selectedRoom.active === 'true');

  const updatedRoom = {
    ...this.selectedRoom,
    active: updatedStatus,
    modifyUserCode: userCode,
    createUserCode: this.selectedRoom.createUserCode || userCode,
    dateModify: new Date(),
    branchCode: this.auth.getUserData()?.branchCode || 'DEFAULT'
  };

  const areaCode = updatedRoom.areaCode || 'DEFAULT';

  this.api.updateRoom(updatedRoom.roomCode, updatedRoom, areaCode).subscribe({
    next: () => {
      this.toastr.success(
        `Phòng ${updatedRoom.roomCode} đã được ${updatedStatus ? 'kích hoạt' : 'ngừng hoạt động'}!`,
        '✅ Thành công'
      );
      this.loadRooms();
    },
    error: (err) => {
      console.error('❌ Lỗi cập nhật:', err);
      this.toastr.danger('Không thể cập nhật trạng thái hoạt động!', 'Lỗi');
    }
  });
}

async onEditConfirm(event: any) {
  const status = event.data.roomStatus;

  // ❌ Nếu trạng thái không hợp lệ thì không cho chỉnh
  if (status !== 'Không duyệt' && status !== 'Chưa gửi duyệt') {
    this.toastrService.warning('Chỉ được chỉnh sửa khi phòng chưa gửi duyệt hoặc không được duyệt.', 'Không được phép');
    event.confirm.reject();
    return;
  }

  const newData = event.newData;
  const detail = await this.loadPriceDetail(newData.roomTypeCode);
  const now = new Date();
  const userCode = this.auth.getUserData()?.userCode || 'admin';

  const roomData = {
    ...event.data,
    ...newData,
    areaCode: newData.areaCode || event.data.areaCode,
    roomTypeCode: newData.roomTypeCode,
    roomName: newData.roomName,
    createUserCode: userCode,
    roomStatus: newData.roomStatus || event.data.roomStatus || 'inactive',
    active: newData.active === true || newData.active === 'true',
    modifyUserCode: userCode,
    dateModify: now,
    inspected: newData.inspected ?? event.data.inspected ?? 'N',
    note: newData.note ?? event.data.note ?? '',
    reason: newData.reason ?? event.data.reason ?? '',
    changeDetail: newData.changeDetail ?? event.data.changeDetail ?? '',
    ...detail
  };

  event.confirm.resolve(roomData);
  this.listEdit = this.listEdit.filter(r => r.roomCode !== roomData.roomCode);
  this.listEdit.push(roomData);
}


sendApproval() {
  if (this.selectedRoom) {
    this.selectedRoom.roomStatus = 'Chờ duyệt';
    this.toastr.success(`Phòng ${this.selectedRoom.roomCode} đã gửi duyệt`, 'Thành công');
    this.listEdit.push(this.selectedRoom);
  }
}

toggleRepair() {
  if (this.selectedRoom) {
    if (this.selectedRoom.roomStatus === 'Đang sửa chữa') {
      this.selectedRoom.roomStatus = 'Trống'; // Hoặc trạng thái khác sau khi sửa xong
    } else {
      this.selectedRoom.roomStatus = 'Đang sửa chữa';
    }
    this.toastr.info(`Phòng ${this.selectedRoom.roomCode} cập nhật trạng thái: ${this.selectedRoom.roomStatus}`);
    this.listEdit.push(this.selectedRoom);
  }
}
toggleCleaning() {
  if (this.selectedRoom) {
    if (this.selectedRoom.roomStatus === 'Đang dọn dẹp') {
      this.selectedRoom.roomStatus = 'Trống'; // Hoặc trạng thái khác sau khi dọn dẹp xong
    } else {
      this.selectedRoom.roomStatus = 'Đang dọn dẹp';
    }
    this.toastr.info(`Phòng ${this.selectedRoom.roomCode} cập nhật trạng thái: ${this.selectedRoom.roomStatus}`);
    this.listEdit.push(this.selectedRoom);
  }
}
updateRoomStatus(newStatus: string) {
  if (!this.selectedRoom) {
    this.toastr.warning('Chưa chọn phòng!', 'Cảnh báo');
    return;
  }
  const userCode = this.auth.getUserData()?.userCode || 'admin';  // 🔥 Lấy từ token hoặc mặc định
  const updatedRoom = {
    ...this.selectedRoom,
    roomStatus: newStatus,
    modifyUserCode: userCode,                // 🔥 Bổ sung trường bắt buộc
    createUserCode: this.selectedRoom.createUserCode || userCode, // 🔥 Phòng khi thiếu, lấy userCode luôn
    dateModify: new Date(),                  // 🔥 Cập nhật ngày sửa
  
  };

  const areaCode = updatedRoom.areaCode || 'DEFAULT';

  this.api.updateRoom(updatedRoom.roomCode, updatedRoom, areaCode).subscribe({
    next: () => {
      this.toastr.success(`Cập nhật trạng thái phòng ${updatedRoom.roomCode} thành "${newStatus}" thành công!`, 'Thành công');
      this.loadRooms(); // Tải lại dữ liệu
    },
    error: err => {
      console.error(err);
      this.toastr.danger('Lỗi khi cập nhật trạng thái!', 'Lỗi');
    }
  });
}


async loadPriceDetail(roomTypeCode: string) {
  if (!this.priceListCode) return null;

  const [priceDetailRes, roomTypeRes] = await Promise.all([
    this.api.searchPriceListDetail({ roomTypeCode, priceListCode: this.priceListCode, page: 1, pageSize: 1 }).toPromise(),
    this.api.searchRoomType({ active: true, page: 1, pageSize: 100 }).toPromise() // Tải toàn bộ RoomType
  ]);

  const priceData = priceDetailRes?.data?.[0];
  const roomTypeData = roomTypeRes?.data?.find(rt => rt.roomType?.roomTypeCode === roomTypeCode)?.roomType;

  return priceData && roomTypeData ? {
    priceOrigin: priceData.originalPrice ?? 0,
    priceList: priceData.price ?? 0,
    extendAdultPrice: priceData.extendAdultPrice ?? 0,
    extendChildrenPrice: priceData.extendChildrenPrice ?? 0,
    area: roomTypeData.area ?? 0,
    standardCapacity: roomTypeData.sPeople ?? 0,  // 👈 sPeople là sức chứa chuẩn
    maxCapacity: roomTypeData.mPeople ?? 0       // 👈 mPeople là sức chứa tối đa
  } : priceData ? {
    priceOrigin: priceData.originalPrice ?? 0,
    priceList: priceData.price ?? 0,
    extendAdultPrice: priceData.extendAdultPrice ?? 0,
    extendChildrenPrice: priceData.extendChildrenPrice ?? 0,
    area: 0,
    standardCapacity: 0,
    maxCapacity: 0
  } : null;
}



async saveRooms() {
  if (this.listAdd.length + this.listEdit.length === 0) {
    this.toastr.warning('Không có dữ liệu để lưu', 'Cảnh báo');
    return;
  }

  const confirm = await Swal.fire({
    title: 'Xác nhận lưu',
    html: `Bạn có chắc lưu ${this.listAdd.length + this.listEdit.length} phòng?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Lưu'
  });
  if (!confirm.isConfirmed) return;

  // 🔥 Lấy branchCode từ token (auth)
  const branchCodeFromToken = this.auth.getUserData()?.branchCode || 'DEFAULT';

  // 🔥 Tạo promises cho create và update
  const createCalls = this.listAdd.map(r => {
    const roomData = {
      ...r,
      branchCode: branchCodeFromToken // 👈 Thêm branchCode chuẩn từ token
    };
    return this.api.createRoom(roomData, roomData.areaCode).toPromise(); // 👈 areaCode truyền chuẩn
  });

  const updateCalls = this.listEdit.map(r => {
    const roomData = {
      ...r,
      branchCode: branchCodeFromToken // 👈 Thêm branchCode chuẩn từ token
    };
    return this.api.updateRoom(roomData.roomCode, roomData, roomData.areaCode).toPromise(); // 👈 areaCode truyền chuẩn
  });

  // 🔥 Gộp promises và xử lý
  Promise.all([...createCalls, ...updateCalls])
    .then(() => {
      this.toastr.success('Lưu thành công!', 'Thành công');
      this.listAdd = [];
      this.listEdit = [];
      this.loadRooms();
    })
    .catch(err => {
      this.toastr.danger('Lỗi lưu!', 'Lỗi');
    });
}


  onRoomSelect(event: any) { this.selectedRoom = event?.data || null; this.hasSelectedRoom = !!this.selectedRoom; }
 viewRoomDetail() {
  if (!this.selectedRoom?.roomCode) {
    this.toastr.warning('Chưa chọn phòng để xem chi tiết!', 'Cảnh báo');
    return;
  }

  this.router.navigate(['/branch/room/roomlistdetail', this.selectedRoom.roomCode]);
}
  viewBookingSchedule() {
  if (!this.selectedRoom?.roomCode) {
    this.toastr.warning('Chưa chọn phòng để xem lịch!', 'Cảnh báo');
    return;
  }

  this.router.navigate(['branch/room/roomschedule', this.selectedRoom.roomCode]);
}

  toggleViewMode(mode: boolean) { this.isCardView = mode; }
  onChangePerPage(val: number) { this.pageSize = val; this.currentPage = 1; this.loadRooms(); }
  onChangePage(val: number) { this.currentPage = val; this.loadRooms(); }
  prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadRooms(); } }
  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadRooms(); } }
}
