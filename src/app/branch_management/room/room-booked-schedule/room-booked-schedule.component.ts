import { Component, ViewChild } from '@angular/core';
import { CalendarOptions } from '@fullcalendar/core';
import { FullCalendarComponent } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import viLocale from '@fullcalendar/core/locales/vi'; // 🇻🇳 Ngôn ngữ tiếng Việt
import { Location } from '@angular/common';
import { PhotelApiService } from '../../../services/photels-api.service';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-room-booked-schedule',
  templateUrl: './room-booked-schedule.component.html',
  styleUrls: ['./room-booked-schedule.component.scss'],
})
export class RoomBookedScheduleComponent {
  @ViewChild('calendar') calendarComponent!: FullCalendarComponent;

  constructor(
    private location: Location,
    private route: ActivatedRoute,
    private api: PhotelApiService
  ) {}

  selectedDate: Date = new Date();
  selectedView: string = 'dayGridMonth';

  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: this.selectedView,
    headerToolbar: false,
    height: 'auto',
    locale: viLocale,
    eventTimeFormat: {}, // ✅ Ẩn giờ trên calendar event
    events: [],
     displayEventTime: false, 
    eventClick: (info) => {
      const bookingCode = info.event.title.replace('Mã đặt phòng: ', '').trim();

      Swal.fire({
        title: `📅 Mã đặt phòng:<br><b>${bookingCode}</b>`,
        html: `<div style="text-align:left;font-size:14px;white-space:pre-wrap;">
${info.event.extendedProps.description}
</div>`,
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: '🔎 Xem đơn đặt phòng',
        cancelButtonText: 'Đóng',
        customClass: {
          popup: 'swal2-calendar-popup',
        },
      }).then((result) => {
        if (result.isConfirmed) {
          window.open(
            `http://localhost:4200/branch/booking/editbooking/${bookingCode}`,
            '_blank'
          );
        }
      });
    },
  };

  ngOnInit(): void {
    const roomCode = this.route.snapshot.paramMap.get('id');
    if (!roomCode) {
      console.error('❌ Không tìm thấy RoomCode trên URL');
      return;
    }

    this.api.getRoomBookings(roomCode).subscribe({
      next: (bookings) => {
        this.calendarOptions.events = (bookings || []).map((b: any) => ({
          title: `Mã đặt phòng: ${b.bookingCode}`,
          start: b.checkInDate,
          end: b.checkOutDate,
          description: `
👤 Họ tên khách: ${b.customer?.customerName || 'Không xác định'}
📞 Số điện thoại: ${b.customer?.phoneNumber || 'Không có'}

🗓️ Thời gian:
- Check-in: ${this.formatVNDateOnly(b.checkInDate)}
- Check-out: ${this.formatVNDateOnly(b.checkOutDate)}

👨‍👩‍👧‍👦 Số lượng người:
- Người lớn: ${b.numAdult}
- Trẻ em: ${b.numChildren}
- Trẻ em phụ thu: ${b.numChildrenExtra}
- Người lớn phụ thu: ${b.numAdultExtra}

📝 Ghi chú: ${b.note || 'Không có'}

💰 Giá tiền:
- Giá cơ bản: ${b.baseRoomFee?.toLocaleString('vi-VN')} đ
- Phụ thu người lớn: ${b.extraAdultFee?.toLocaleString('vi-VN')} đ
- Phụ thu trẻ em: ${b.extraChildrenFee?.toLocaleString('vi-VN')} đ
- Tổng tiền: ${b.price?.toLocaleString('vi-VN')} đ

📄 Tình trạng đặt phòng: ${b.bookingStatus}
💳 Trạng thái thanh toán: ${b.invoice?.paymentStatus || 'Không rõ'}
🧾 Tổng tiền hóa đơn: ${b.invoice?.totalAmount?.toLocaleString('vi-VN')} đ
          `.trim(),
        }));
      },
      error: (err) => {
        console.error('❌ Lỗi khi lấy dữ liệu đặt phòng:', err);
      },
    });
  }

  // ✅ Chỉ format ngày (không có giờ)
  formatVNDateOnly(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  changeView(viewType: string) {
    this.selectedView = viewType;
    const calendarApi = this.calendarComponent.getApi();
    calendarApi.changeView(viewType);
  }

  goToday() {
    const calendarApi = this.calendarComponent.getApi();
    calendarApi.today();
  }

  onDateChange(newDate: Date) {
    const calendarApi = this.calendarComponent.getApi();
    calendarApi.gotoDate(newDate);
  }

  goBack(): void {
    this.location.back();
  }
}
