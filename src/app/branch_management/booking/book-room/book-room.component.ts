import { Component, AfterViewInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { GuestInfoDialogComponent } from './Guest-Info-Dialog/guest-info-dialog.component';
import { RoomGuestSelectorComponent } from './Room-Guest-Selector/room-guest-selector.component';
import { AuthAdminService } from '../../../admin/login-admin/auth-admin.service';
import { PhotelApiService } from '../../../services/photels-api.service';
import { CustomerListComponent } from '../../customer/CustomerList/customer-list.component';

interface Booking {
  checkInDate: string;
  checkOutDate: string;
}

interface Room {
  roomCode: string; // 🔥 map chuẩn từ dữ liệu JSON
  roomName: string;
  roomTypeCode: string;
  roomTypeName: string;
  branchCode: string;
  branchName: string;
  areaCode: string;
  areaName: string;
  roomStatus: string;
  originalPrice: number;
  listedPrice: number;
  area: number;
  sPeople: number;
  mPeople: number;
  active: boolean;
  bookings: Booking[];
  checkIn?: string;
  checkOut?: string;
  selectedAdults?: number;
  selectedChildren?: number;
  selectedBabies?: number; // 🔥 số em bé
  totalAmount?: number;
  guests?: any;
}

@Component({
  selector: 'ngx-book-room',
  templateUrl: './book-room.component.html',
  styleUrls: ['./book-room.component.scss'],
})
export class BookRoomComponent implements AfterViewInit {
  customers = [
    { id: 1, name: 'Nguyễn Văn A' },
    { id: 2, name: 'Trần Thị B' },
  ];
  selectedCustomer: any = null;
  isReadyToFind = false;
  selectedAvailableRoom: any = null;
  selectedBookedRoom: any = null;
  allRooms: Room[] = [];
  availableRooms = new LocalDataSource([]);
  bookedRooms = new LocalDataSource([]);
  bookedRoomList: any[] = [];
  dateRange: { start: Date; end: Date } | null = null;

  constructor(private dialogService: NbDialogService,private api: PhotelApiService,
  private authService: AuthAdminService,private toastrService: NbToastrService) {
   // this.loadRooms();
  }

ngAfterViewInit() {
  this.bookedRooms.onChanged().subscribe(() => {
    (this.bookedRooms as any).getAll().then(data => {
      this.bookedRoomList = data;
      this.selectedBookedRoom = data[0] || null; // 🔥 auto chọn dòng đầu tiên
    });
  });
}

onSelectCustomer() {
  this.dialogService.open(CustomerListComponent, {
    context: { mode: 'select' },
  }).onClose.subscribe((result) => {
    if (result) {
      if (!result.active) {
        this.toastrService.warning('Khách hàng đã bị khóa. Vui lòng chọn khách khác!', 'Không hợp lệ');
        return;
      }
      this.selectedCustomer = result;
      console.log(result);
    }
  });
}


  loadRooms() {
    this.allRooms = [
      {
        roomCode: 'RM1748962877076',
        roomName: 'Phòng 309',
        roomTypeCode: 'RT20250531140410',
        roomTypeName: 'Family',
        branchCode: 'BRH1748945706766',
        branchName: 'Photel Vũng Tàu',
        areaCode: 'AR2025052802481311',
        areaName: 'Tầng 11',
        roomStatus: 'Chờ duyệt',
        originalPrice: 700000,
        listedPrice: 800000,
        area: 35,
        sPeople: 4,
        mPeople: 6,
        active: true,
        bookings: []
      },
      // Giữ nguyên dữ liệu mẫu cũ để đủ dòng
      {
        roomCode: 'RMDEFAULT',
        roomName: 'Phòng 102',
        roomTypeCode: 'RTDEFAULT',
        roomTypeName: 'Deluxe',
        branchCode: 'BRDEFAULT',
        branchName: 'Photel HCM',
        areaCode: 'ARDEFAULT',
        areaName: 'Tầng 3',
        roomStatus: 'Trống',
        originalPrice: 950000,
        listedPrice: 750000,
        area: 30,
        sPeople: 3,
        mPeople: 4,
        active: true,
        bookings: []
      }
    ];
  }

  updateFindRoomButtonState() {
    this.isReadyToFind = !!(this.dateRange && this.dateRange.start && this.dateRange.end);
  }

  parseDate(dateStr: string): Date | null {
    return dateStr ? new Date(`${dateStr}T00:00:00`) : null;
  }

  isDateOverlap(start1: Date, end1: Date, start2: Date, end2: Date): boolean {
    return start1 < end2 && start2 < end1;
  }

onFindRooms() {
  if (!this.dateRange) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (this.dateRange.start <= today || this.dateRange.end <= today){
    this.toastrService.warning('Không thể đặt phòng với ngày trong quá khứ!', 'Ngày không hợp lệ');
    return;
  }

  const { start, end } = this.dateRange;
  const userData = this.authService.getUserData();
  const branchCode = userData?.branchCode || '';

  // 🔥 Reset bảng khi tìm phòng mới
  this.bookedRooms.load([]);
  this.bookedRoomList = [];
  this.selectedAvailableRoom = null;
  this.selectedBookedRoom = null;

  // ❌ Đừng gọi load() trước khi có dữ liệu
  this.api.searchAvailableRooms(
    start.toISOString().slice(0, 10),
    end.toISOString().slice(0, 10),
    branchCode
  ).subscribe(res => {
    this.allRooms = res?.data || [];
    this.availableRooms.load(this.allRooms).then(() => {
      this.availableRooms.getAll().then(data => {
        this.selectedAvailableRoom = data[0] || null;
      });
    });
  });
}



onAddRoom(event: any) {
  const selectedRoom = event.data;

  this.dialogService.open(RoomGuestSelectorComponent, {
    context: {
      sPeople: selectedRoom.sPeople,
      mPeople: selectedRoom.mPeople,
      baby: selectedRoom.baby,

      roomTypeName: selectedRoom.roomTypeName,
      listedPrice: selectedRoom.listedPrice,
      extendAdultPrice: selectedRoom.extendAdultPrice,
      extendChildrenPrice: selectedRoom.extendChildrenPrice,
    }
  }).onClose.subscribe((guestData) => {
    if (guestData && this.dateRange) {
      const nights = Math.floor(
        (this.dateRange.end.getTime() - this.dateRange.start.getTime()) / (1000 * 60 * 60 * 24)
      );

      const totalGuests = guestData.adults + guestData.children;
      const overGuests = Math.max(0, totalGuests - selectedRoom.sPeople);

      // Tính tạm logic chia dôi khách vượt chuẩn
      const extraAdults = Math.max(0, guestData.adults - selectedRoom.sPeople);
      const remainingOver = overGuests - extraAdults;
      const extraChildren = Math.max(0, remainingOver);

      const extraAdultFee = extraAdults * selectedRoom.extendAdultPrice;
      const extraChildFee = extraChildren * selectedRoom.extendChildrenPrice;

      const totalAmount = nights * (selectedRoom.listedPrice + extraAdultFee + extraChildFee);

      const newItem = {
        ...selectedRoom,
        checkIn: this.dateRange.start.toISOString().slice(0, 10),
        checkOut: this.dateRange.end.toISOString().slice(0, 10),
        selectedAdults: guestData.adults,
        selectedChildren: guestData.children,
        selectedBabies: guestData.babies,
        totalAmount,
      };

      this.bookedRooms.append(newItem);
      this.bookedRooms.getAll().then(data => {
        this.selectedBookedRoom = data[0] || null;
      });

      this.availableRooms.getAll().then((available) => {
        const updatedAvailable = available.filter(r => r.roomCode !== selectedRoom.roomCode);
        this.availableRooms.load(updatedAvailable);
      });

      this.selectedAvailableRoom = null;
    }
  });
}



  onAvailableRoomSelect(event: any) { this.selectedAvailableRoom = event.data; }
  onBookedRoomSelect(event: any) { this.selectedBookedRoom = event.data; }
onRemoveBookedRoom() {
  if (!this.selectedBookedRoom) return;

  const roomToRestore = this.selectedBookedRoom; // 👈 giữ lại trước khi null

  (this.bookedRooms as any).getAll().then((data: any[]) => {
    const updated = data.filter(r => r.roomCode !== roomToRestore.roomCode);
    this.bookedRooms.load(updated).then(() => {
      this.bookedRooms.getAll().then(data => {
        this.selectedBookedRoom = data[0] || null;
      });
    });

    // ✅ Thêm lại phòng vào danh sách khả dụng
    this.availableRooms.getAll().then((available) => {
      const updatedAvailable = [...available, roomToRestore];
      this.availableRooms.load(updatedAvailable);
    });

    // ❌ Bỏ cái này xuống dưới
    this.selectedBookedRoom = null;
  });
}



  onOpenGuestInfo(event: any) { this.dialogService.open(GuestInfoDialogComponent, { context: { room: event.data } }); }
  getTotalBookedAmount(): number { return this.bookedRoomList.reduce((sum, r) => sum + (r.totalAmount || 0), 0); }

availableRoomSettings = {
  actions: false,
  selectMode: 'single',
  columns: {
    roomCode: { title: 'Mã phòng', type: 'string' },
    roomName: { title: 'Tên phòng', type: 'string' },
    roomTypeName: { title: 'Hạng phòng', type: 'string' },
    areaName: { title: 'Khu vực', type: 'string' },
    originalPrice: { title: 'Giá gốc', type: 'number' },
    listedPrice: { title: 'Giá niêm yết', type: 'number' },
    extendAdultPrice: { title: 'Phụ thu người lớn', type: 'number' },
    extendChildrenPrice: { title: 'Phụ thu trẻ em', type: 'number' },
    area: { title: 'Diện tích (m²)', type: 'number' },
    sPeople: { title: 'Tổng người chuẩn', type: 'number' },
    mPeople: { title: 'Tổng người tối đa', type: 'number' },
    baby: { title: 'Tối đa em bé', type: 'number' }
  }
};

bookedRoomSettings = {
  actions: false,
  selectMode: 'single',
  columns: {
    roomCode: { title: 'Mã phòng', type: 'string' },
    roomName: { title: 'Tên phòng', type: 'string' },
    roomTypeName: { title: 'Hạng phòng', type: 'string' },
    areaName: { title: 'Khu vực', type: 'string' },
    roomStatus: { title: 'Trạng thái', type: 'string' },
    originalPrice: { title: 'Giá gốc', type: 'number' },
    listedPrice: { title: 'Giá niêm yết', type: 'number' },
    extendAdultPrice: { title: 'Phụ thu người lớn', type: 'number' },
    extendChildrenPrice: { title: 'Phụ thu trẻ em', type: 'number' },
    area: { title: 'Diện tích (m²)', type: 'number' },
    sPeople: { title: 'Tổng người chuẩn', type: 'number' },
    mPeople: { title: 'Tổng người tối đa', type: 'number' },
    baby: { title: 'Tối đa em bé', type: 'number' },

    selectedAdults: { title: 'Đã chọn: Người lớn', type: 'number' },
    selectedChildren: { title: 'Đã chọn: Trẻ em', type: 'number' },
    selectedBabies: { title: 'Đã chọn: Em bé', type: 'number' },
    totalAmount: { title: 'Tổng tiền', type: 'number' }
  }
};


onViewRoomTypeInfo() {
  if (this.selectedAvailableRoom?.roomTypeCode) {
    const roomTypeCode = this.selectedAvailableRoom.roomTypeCode;
    window.open(`/admin/room/roomtypeinfo/view/${roomTypeCode}`, '_blank');
  }
}
onViewRoomTypeInfoFromBooked() {
  if (this.selectedBookedRoom?.roomTypeCode) {
    const roomTypeCode = this.selectedBookedRoom.roomTypeCode;
    window.open(`/admin/room/roomtypeinfo/view/${roomTypeCode}`, '_blank');
  }
}

  onBack() { window.history.back(); }
onSubmitBooking() {
  if (!this.selectedCustomer || this.bookedRoomList.length === 0 || !this.dateRange) {
    this.toastrService.warning('Vui lòng chọn khách, phòng và ngày!', 'Thiếu thông tin');

    const today = new Date();
today.setHours(0, 0, 0, 0);

if (this.dateRange.start <= today || this.dateRange.end <= today){
  this.toastrService.warning('Không thể đặt phòng với ngày trong quá khứ!', 'Ngày không hợp lệ');
  return;
}
    return;
  }

  const userData = this.authService.getUserData();

  const invoiceData = {
  invoiceCode: `INV${Date.now()}`,
  customerCode: this.selectedCustomer.customerId,
  customerName: this.selectedCustomer.customerName,
  phoneNumber: this.selectedCustomer.phoneNumber,
  email: this.selectedCustomer.email,
  gender: this.selectedCustomer.gender,
  address: this.selectedCustomer.address,
  branchCode: userData?.branchCode || '',
  invoiceDate: new Date().toISOString(),
  checkInDate: this.dateRange.start.toISOString(),
  checkOutDate: this.dateRange.end.toISOString(),
  totalAmount: this.getTotalBookedAmount(),
  paymentStatus: 'Chưa thanh toán',
  createUserCode: userData?.userCode || '',
  modifyUserCode: userData?.userCode || ''
};

  console.log("DITTTT", invoiceData)
  // 🔥 Bước 1: Tạo hóa đơn
  this.api.createInvoice(invoiceData).subscribe({
    next: (invoiceRes) => {
      const invoiceCode = invoiceRes?.data?.invoiceCode || invoiceData.invoiceCode;

      const bookings = this.bookedRoomList.map(room => {
        const extraAdult = Math.max(0, room.selectedAdults - room.sPeople);
        const extraChild = Math.max(0, room.selectedChildren - (room.sPeople - room.selectedAdults));
        const days = Math.floor((this.dateRange.end.getTime() - this.dateRange.start.getTime()) / (1000 * 60 * 60 * 24));

        return {
          bookingCode: `BK${Date.now()}${Math.floor(Math.random() * 1000)}`,
          invoiceCode,
          roomCode: room.roomCode,
          
          branchCode: room.branchCode,
     
          checkInDate: invoiceData.checkInDate,
          checkOutDate: invoiceData.checkOutDate,
          numAdult: room.selectedAdults,
          numChildren: room.selectedChildren,
          numBaby: room.selectedBabies,
          numAdultExtra: extraAdult,
          numChildrenExtra: extraChild,
          extraAdultFee: extraAdult * 100000,
          extraChildrenFee: extraChild * 50000,
          baseRoomFee: room.listedPrice,
          numRentDays: days,
          price: room.totalAmount,
          bookingStatus: 'Chưa sử dụng',
         createUserCode: userData?.userCode || 'admin',
modifyUserCode: userData?.userCode || 'admin',
         customerCode: this.selectedCustomer.customerId,
        };
      });

      // 🔥 Bước 2: Gọi API tạo tất cả booking
      Promise.all(bookings.map(b => this.api.createBooking(b).toPromise()))
         .then(() => {
    this.toastrService.success('Tạo hóa đơn và booking thành công!', 'Thành công');
setTimeout(() => {
  window.location.href = '/branch/booking/booklist'; // bỏ luôn domain
}, 3000);

  })
        .catch(err => console.error('Lỗi khi tạo booking:', err));
    },
    error: err => {
      console.error('Lỗi khi tạo hóa đơn:', err);
     this.toastrService.danger('Không thể tạo hóa đơn. Vui lòng thử lại.', 'Lỗi');
    }
  });
}


}
