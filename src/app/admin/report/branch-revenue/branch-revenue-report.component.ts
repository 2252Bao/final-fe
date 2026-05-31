import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import * as XLSX from 'xlsx-js-style';

@Component({
  selector: 'ngx-branch-revenue-report',
  templateUrl: './branch-revenue-report.component.html',
  styleUrls: ['./branch-revenue-report.component.scss'],
})
export class BranchRevenueReportComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedBranch: any = null;

  reportType: 'month' | 'year' = 'month';
  branchOptions = ['Tất cả', 'Chi nhánh 1', 'Chi nhánh 2', 'Chi nhánh 3'];
  selectedBranchFilter = 'Tất cả';
  selectedMonth = '01';
  selectedYear = '2025';

  allData: any[] = [];
  reportTitle = '';
  totalRevenueSum: number = 0;

  constructor(private toastrService: NbToastrService) {}

  ngOnInit(): void {
    this.generateFakeData();
    this.filterData();
  }

  generateFakeData(): void {
    const years = ['2023', '2024', '2025'];
    const months = ['01','02','03','04','05','06','07','08','09','10','11','12'];
    const branches = ['Chi nhánh 1', 'Chi nhánh 2', 'Chi nhánh 3'];

    this.allData = [];

    for (const year of years) {
      for (const month of months) {
        for (let day = 1; day <= 30; day++) {
          for (let i = 0; i < branches.length; i++) {
            const roomCount = Math.floor(Math.random() * 100 + 50);
            const occupiedRooms = Math.floor(Math.random() * roomCount);
            this.allData.push({
              branchCode: `CN${i + 1}`,
              branchName: branches[i],
              reportDay: day.toString().padStart(2, '0'),
              reportMonth: month,
              reportYear: year,
              bookingRevenue: Math.floor(Math.random() * 10_000_000 + 3_000_000),
              serviceRevenue: Math.floor(Math.random() * 5_000_000 + 1_000_000),
              bookingCount: Math.floor(Math.random() * 20 + 5),
              roomCount,
              occupiedRooms,
            });
          }
        }
      }
    }
  }

  filterData(): void {
    const filtered = this.allData.filter(item => {
      const matchBranch = this.selectedBranchFilter === 'Tất cả' || item.branchName === this.selectedBranchFilter;
      const matchYear = item.reportYear === this.selectedYear;
      const matchMonth = this.reportType === 'month' ? item.reportMonth === this.selectedMonth : true;
      return matchBranch && matchYear && matchMonth;
    });

    let result: any[] = [];

    if (this.reportType === 'month') {
      const days = Array.from({ length: 30 }, (_, i) => (i + 1).toString().padStart(2, '0'));
      result = days.map(day => {
        const group = filtered.filter(item => item.reportDay === day);
        const bookingRevenue = group.reduce((sum, x) => sum + x.bookingRevenue, 0);
        const serviceRevenue = group.reduce((sum, x) => sum + x.serviceRevenue, 0);
        const totalRevenue = bookingRevenue + serviceRevenue;
        const roomCount = group.reduce((sum, x) => sum + x.roomCount, 0);
        const occupiedRooms = group.reduce((sum, x) => sum + x.occupiedRooms, 0);
        const avgOccupancy = roomCount ? Math.round((occupiedRooms / roomCount) * 100) : 0;
        const bookingCount = group.reduce((sum, x) => sum + x.bookingCount, 0);

        return {
          label: `Ngày ${day}`,
          bookingRevenue,
          serviceRevenue,
          totalRevenue,
          roomCount,
          occupiedRooms,
          avgOccupancy,
          bookingCount,
        };
      });

      this.reportTitle = `Báo cáo doanh thu theo ngày - ${this.selectedMonth}/${this.selectedYear} - ${this.selectedBranchFilter}`;
    } else {
      const months = ['01','02','03','04','05','06','07','08','09','10','11','12'];
      result = months.map(month => {
        const group = filtered.filter(item => item.reportMonth === month);
        const bookingRevenue = group.reduce((sum, x) => sum + x.bookingRevenue, 0);
        const serviceRevenue = group.reduce((sum, x) => sum + x.serviceRevenue, 0);
        const totalRevenue = bookingRevenue + serviceRevenue;
        const bookingCount = group.reduce((sum, x) => sum + x.bookingCount, 0);

        return {
          label: `Tháng ${month}`,
          bookingRevenue,
          serviceRevenue,
          totalRevenue,
          bookingCount,
        };
      });

      this.reportTitle = `Báo cáo doanh thu theo tháng - Năm ${this.selectedYear} - ${this.selectedBranchFilter}`;
    }

    this.totalRevenueSum = result.reduce((sum, item) => sum + item.totalRevenue, 0);
    this.source.load(result);
    this.updateTableColumns();
  }

  updateTableColumns(): void {
    const baseColumns: any = {
      label: { title: 'Ngày / Tháng', type: 'string' },
      bookingCount: { title: 'Lượt đặt phòng', type: 'number' },
      bookingRevenue: {
        title: 'Doanh thu phòng',
        type: 'number',
        valuePrepareFunction: value => `${value.toLocaleString()} đ`,
      },
      serviceRevenue: {
        title: 'Doanh thu dịch vụ',
        type: 'number',
        valuePrepareFunction: value => `${value.toLocaleString()} đ`,
      },
      totalRevenue: {
        title: 'Tổng doanh thu',
        type: 'number',
        valuePrepareFunction: value => `${value.toLocaleString()} đ`,
      },
    };

    if (this.reportType === 'month') {
      baseColumns['roomCount'] = { title: 'Tổng số phòng', type: 'number' };
      baseColumns['occupiedRooms'] = { title: 'Phòng có khách', type: 'number' };
      baseColumns['avgOccupancy'] = {
        title: 'Tỷ lệ lấp đầy (%)',
        type: 'number',
        valuePrepareFunction: value => `${value}%`,
      };
    }

    this.settings = {
      ...this.settings,
      columns: baseColumns,
    };
  }

  onBranchRowSelect(event: any) {
    this.selectedBranch = event?.data || null;
  }

  saveReport(): void {
    if (!this.selectedBranch) return;
    this.toastrService.success(`Đã lưu báo cáo cho "${this.selectedBranch.label}"`, 'Thành công');
  }

  exportToExcel(): void {
    this.source.getAll().then(data => {
      if (!data || data.length === 0) {
        this.toastrService.warning('Không có dữ liệu để xuất.', 'Thông báo');
        return;
      }
  
      const isMonth = this.reportType === 'month';
      const today = new Date();
      const formattedDate = today.toLocaleDateString('vi-VN');
      const user = 'Admin Hệ thống';
  
      // Headers theo loại báo cáo
      const headers = isMonth
        ? ['Ngày', 'Lượt đặt phòng', 'Phòng có khách', 'Tổng số phòng', 'Tỷ lệ lấp đầy (%)', 'Doanh thu phòng', 'Doanh thu dịch vụ', 'Tổng doanh thu']
        : ['Tháng', 'Lượt đặt phòng', 'Doanh thu phòng', 'Doanh thu dịch vụ', 'Tổng doanh thu'];
  
      const worksheetData: any[][] = [];
  
      // Thông tin đầu báo cáo
      worksheetData.push([this.reportTitle]);
      worksheetData.push([`Ngày xuất: ${formattedDate}`]);
      worksheetData.push([`Người xuất: ${user}`]);
      worksheetData.push([`Chi nhánh: ${this.selectedBranchFilter}`]);
      worksheetData.push([`Tổng doanh thu: ${this.totalRevenueSum.toLocaleString()} đ`]);
      worksheetData.push([]); // Dòng trống
      worksheetData.push(headers); // Dòng tiêu đề bảng
  
      // Dữ liệu
      data.forEach(item => {
        const row = isMonth
          ? [
              item.label,
              item.bookingCount,
              item.occupiedRooms,
              item.roomCount,
              item.avgOccupancy,
              item.bookingRevenue,
              item.serviceRevenue,
              item.totalRevenue
            ]
          : [
              item.label,
              item.bookingCount,
              item.bookingRevenue,
              item.serviceRevenue,
              item.totalRevenue
            ];
        worksheetData.push(row);
      });
  
      const ws = XLSX.utils.aoa_to_sheet(worksheetData);
      const mergeCount = headers.length - 1;
  
      // Merge tiêu đề
      ws['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: mergeCount } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: mergeCount } },
        { s: { r: 2, c: 0 }, e: { r: 2, c: mergeCount } },
        { s: { r: 3, c: 0 }, e: { r: 3, c: mergeCount } },
        { s: { r: 4, c: 0 }, e: { r: 4, c: mergeCount } },
      ];
  
      // Style dòng đầu
      for (let i = 0; i <= 4; i++) {
        const cell = ws[`A${i + 1}`];
        if (cell) {
          cell.s = {
            font: { bold: true, sz: i === 0 ? 16 : 12 },
            alignment: { horizontal: 'left' },
          };
        }
      }
  
      // Style tiêu đề bảng
      headers.forEach((_, colIndex) => {
        const addr = XLSX.utils.encode_cell({ r: 6, c: colIndex });
        if (ws[addr]) {
          ws[addr].s = {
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
  
      // Style dữ liệu
      for (let row = 7; row < worksheetData.length; row++) {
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
  
      // Cài đặt độ rộng cột
      ws['!cols'] = headers.map(() => ({ wch: 25 }));
  
      // Ghi file
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Báo cáo');
      XLSX.writeFile(wb, 'BaoCaoDoanhThu.xlsx');
    });
  }
  
  

  settings: any = {
    actions: {
      add: false,
      edit: false,
      delete: false,
      position: 'right',
      columnTitle: 'Hành động',
    },
    pager: {
      display: true,
      perPage: 15,
    },
    columns: {},
  };
}
