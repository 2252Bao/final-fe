import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import * as XLSX from 'xlsx-js-style';

@Component({
  selector: 'ngx-booking-report',
  templateUrl: './booking-report.component.html',
  styleUrls: ['./booking-report.component.scss'],
})
export class BookingReportComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  allData: any[] = [];
  reportType: 'month' | 'year' = 'month';
  selectedMonth = '01';
  selectedYear = '2025';
  reportTitle = '';
  totalBookings = 0;

  months = Array.from({ length: 12 }, (_, i) => ({
    label: `Tháng ${i + 1}`,
    value: (i + 1).toString().padStart(2, '0'),
  }));

  years = ['2023', '2024', '2025', '2026'];

  constructor(private toastrService: NbToastrService) {}

  ngOnInit(): void {
    this.generateFakeData();
    this.filterData();
  }

  generateFakeData(): void {
    const roomTypes = ['Standard', 'Deluxe', 'Suite'];
    const statuses = ['Trống', 'Đặt', 'Bảo trì'];
    const customers = ['Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C'];
    this.allData = [];

    for (let m = 1; m <= 12; m++) {
      for (let d = 1; d <= 30; d++) {
        for (let i = 0; i < 5; i++) {
          const status = statuses[Math.floor(Math.random() * statuses.length)];
          const cancelled = Math.random() < 0.2;
          this.allData.push({
            reportDay: d.toString().padStart(2, '0'),
            reportMonth: m.toString().padStart(2, '0'),
            reportYear: '2025',
            roomType: roomTypes[Math.floor(Math.random() * roomTypes.length)],
            status,
            customerName: customers[Math.floor(Math.random() * customers.length)],
            cancelled,
          });
        }
      }
    }
  }

  filterData(): void {
    const filtered = this.allData.filter(x =>
      x.reportYear === this.selectedYear &&
      (this.reportType === 'year' || x.reportMonth === this.selectedMonth)
    );

    let result: any[] = [];

    if (this.reportType === 'month') {
      result = Array.from({ length: 30 }, (_, i) => {
        const day = (i + 1).toString().padStart(2, '0');
        const daily = filtered.filter(x => x.reportDay === day);
        const bookingCount = daily.length;
        const cancelledCount = daily.filter(x => x.cancelled).length;
        const statusCounts = {
          trong: daily.filter(x => x.status === 'Trống').length,
          dat: daily.filter(x => x.status === 'Đặt').length,
          baoTri: daily.filter(x => x.status === 'Bảo trì').length,
        };

        return {
          label: `Ngày ${day}`,
          bookingCount,
          cancelledCount,
          ...statusCounts,
        };
      });

      this.reportTitle = `Báo cáo đặt phòng theo ngày - ${this.selectedMonth}/${this.selectedYear}`;
    } else {
      result = Array.from({ length: 12 }, (_, i) => {
        const month = (i + 1).toString().padStart(2, '0');
        const monthly = filtered.filter(x => x.reportMonth === month);
        const bookingCount = monthly.length;
        const cancelledCount = monthly.filter(x => x.cancelled).length;
        return {
          label: `Tháng ${month}`,
          bookingCount,
          cancelledCount,
        };
      });

      this.reportTitle = `Báo cáo đặt phòng theo tháng - Năm ${this.selectedYear}`;
    }

    this.totalBookings = result.reduce((sum, x) => sum + x.bookingCount, 0);
    this.source.load(result);
    this.updateTableColumns();
  }

  updateTableColumns() {
    const base: any = {
      label: { title: 'Ngày / Tháng', type: 'string' },
      bookingCount: { title: 'Tổng lượt đặt', type: 'number' },
      cancelledCount: { title: 'Huỷ đặt', type: 'number' },
    };

    if (this.reportType === 'month') {
      base['trong'] = { title: 'Trống', type: 'number' };
      base['dat'] = { title: 'Đã đặt', type: 'number' };
      base['baoTri'] = { title: 'Bảo trì', type: 'number' };
    }

    this.settings = { ...this.settings, columns: base };
  }

  exportToExcel(): void {
    this.source.getAll().then(data => {
      if (!data || data.length === 0) {
        this.toastrService.warning('Không có dữ liệu để xuất.', 'Thông báo');
        return;
      }
  
      const today = new Date();
      const formattedDate = today.toLocaleDateString('vi-VN');
      const user = 'Admin Hệ thống';
  
      const headers = Object.keys(this.settings.columns || {}).map(key => this.settings.columns[key].title);
      const rawKeys = Object.keys(this.settings.columns || {});
  
      const worksheetData: any[][] = [];
  
      worksheetData.push([this.reportTitle]);
      worksheetData.push([`Ngày xuất: ${formattedDate}`]);
      worksheetData.push([`Người xuất: ${user}`]);
      worksheetData.push([`Tổng lượt đặt: ${this.totalBookings.toLocaleString()}`]);
      worksheetData.push([]); // Dòng trống
      worksheetData.push(headers); // Dòng tiêu đề bảng
  
      // Dữ liệu chính
      data.forEach(item => {
        worksheetData.push(rawKeys.map(key => item[key]));
      });
  
      const ws = XLSX.utils.aoa_to_sheet(worksheetData);
      const mergeCount = headers.length - 1;
  
      // Merge dòng đầu
      ws['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: mergeCount } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: mergeCount } },
        { s: { r: 2, c: 0 }, e: { r: 2, c: mergeCount } },
        { s: { r: 3, c: 0 }, e: { r: 3, c: mergeCount } },
      ];
  
      // Style cho dòng thông tin đầu
      for (let i = 0; i <= 3; i++) {
        const cell = ws[`A${i + 1}`];
        if (cell) {
          cell.s = {
            font: { bold: true, sz: i === 0 ? 16 : 12 },
            alignment: { horizontal: 'left' },
          };
        }
      }
  
      // Style cho dòng tiêu đề bảng
      headers.forEach((_, colIndex) => {
        const cellAddress = XLSX.utils.encode_cell({ r: 5, c: colIndex });
        if (ws[cellAddress]) {
          ws[cellAddress].s = {
            font: { bold: true, color: { rgb: 'FFFFFF' } },
            fill: { fgColor: { rgb: '4F81BD' } },
            alignment: { horizontal: 'center', vertical: 'center' },
            border: {
              top: { style: 'thin', color: { rgb: '000000' } },
              bottom: { style: 'thin', color: { rgb: '000000' } },
              left: { style: 'thin', color: { rgb: '000000' } },
              right: { style: 'thin', color: { rgb: '000000' } },
            },
          };
        }
      });
  
      // Style cho dữ liệu bảng
      for (let row = 6; row < worksheetData.length; row++) {
        for (let col = 0; col < headers.length; col++) {
          const addr = XLSX.utils.encode_cell({ r: row, c: col });
          if (ws[addr]) {
            ws[addr].s = {
              alignment: { horizontal: 'center', vertical: 'center' },
              border: {
                top: { style: 'thin', color: { rgb: '000000' } },
                bottom: { style: 'thin', color: { rgb: '000000' } },
                left: { style: 'thin', color: { rgb: '000000' } },
                right: { style: 'thin', color: { rgb: '000000' } },
              },
            };
          }
        }
      }
  
      ws['!cols'] = headers.map(() => ({ wch: 25 }));
  
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Báo cáo');
      XLSX.writeFile(wb, 'BaoCaoDatPhong.xlsx');
    });
  }
  

  onMonthChange(value: string) {
    this.selectedMonth = value;
    this.filterData();
  }

  onYearChange(value: string) {
    this.selectedYear = value;
    this.filterData();
  }

  onReportTypeChange(value: 'month' | 'year') {
    this.reportType = value;
    this.filterData();
  }

  settings: any = {
    actions: { add: false, edit: false, delete: false, position: 'right', columnTitle: 'Hành động' },
    pager: { display: true, perPage: 15 },
    columns: {},
  };
}
