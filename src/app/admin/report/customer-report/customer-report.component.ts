import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import * as XLSX from 'xlsx-js-style';

@Component({
  selector: 'ngx-customer-report',
  templateUrl: './customer-report.component.html',
  styleUrls: ['./customer-report.component.scss'],
})
export class CustomerReportComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  allData: any[] = [];
  reportType: 'month' | 'year' = 'month';
  selectedMonth = '01';
  selectedYear = '2025';
  reportTitle = '';
  totalCustomers = 0;
  totalVietnamese = 0;
  totalForeigners = 0;

  branches = ['Tất cả', 'Chi nhánh 1', 'Chi nhánh 2', 'Chi nhánh 3'];
  selectedBranch = 'Tất cả';

  constructor(private toastrService: NbToastrService) {}

  ngOnInit(): void {
    this.generateFakeData();
    this.filterData();
  }

  generateFakeData(): void {
    const customers = ['Nguyễn Văn A', 'Trần Thị B', 'John Smith', 'Lê Văn C', 'Maria Garcia'];
    const nationalities = ['Việt Nam', 'Nước ngoài'];
    const services = ['Spa', 'Gym', 'Buffet', 'Bar', 'Giặt ủi'];
    const goods = ['Nước suối', 'Snack', 'Rượu', 'Sữa', 'Cà phê'];
    const branches = ['Chi nhánh 1', 'Chi nhánh 2', 'Chi nhánh 3'];

    this.allData = [];

    for (let i = 0; i < 100; i++) {
      const isReturning = Math.random() < 0.4;
      const customer = customers[Math.floor(Math.random() * customers.length)];
      const branch = branches[Math.floor(Math.random() * branches.length)];
      const nationality = nationalities[Math.floor(Math.random() * nationalities.length)];
      const favoriteService = services[Math.floor(Math.random() * services.length)];
      const favoriteGoods = goods[Math.floor(Math.random() * goods.length)];
      const visitMonth = (Math.floor(Math.random() * 12) + 1).toString().padStart(2, '0');

      this.allData.push({
        customer,
        isReturning,
        branch,
        nationality,
        favoriteService,
        favoriteGoods,
        visitMonth,
        visitYear: '2025',
      });
    }
  }

  filterData(): void {
    const filtered = this.allData.filter(x =>
      x.visitYear === this.selectedYear &&
      (this.reportType === 'year' || x.visitMonth === this.selectedMonth) &&
      (this.selectedBranch === 'Tất cả' || x.branch === this.selectedBranch)
    );

    const grouped = filtered.reduce((acc, curr) => {
      const key = curr.customer;
      if (!acc[key]) {
        acc[key] = { ...curr, count: 1 };
      } else {
        acc[key].count += 1;
      }
      return acc;
    }, {} as any);

    const result = Object.values(grouped).map((item: any) => {
      const loyaltyLevel =
        item.count >= 5 ? 'VIP' :
        item.count >= 3 ? 'Trung thành' : 'Khách mới';

      return {
        customer: item.customer,
        branch: item.branch,
        nationality: item.nationality,
        returningTimes: item.count,
        loyaltyLevel,
        favoriteService: item.favoriteService,
        favoriteGoods: item.favoriteGoods,
      };
    });

    this.totalCustomers = result.length;
    this.totalVietnamese = result.filter(x => x.nationality === 'Việt Nam').length;
    this.totalForeigners = result.filter(x => x.nationality === 'Nước ngoài').length;
    this.source.load(result);
    this.reportTitle = `Báo cáo khách hàng theo ${this.reportType === 'month' ? 'tháng ' + this.selectedMonth : 'năm'} - ${this.selectedYear}`;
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
  
      const headers = [
        'Tên khách hàng',
        'Chi nhánh',
        'Quốc tịch',
        'Số lần quay lại',
        'Phân loại khách hàng',
        'Dịch vụ yêu thích',
        'Hàng hóa thường dùng'
      ];
  
      const worksheetData: any[][] = [];
  
      worksheetData.push([this.reportTitle]);
      worksheetData.push([`Ngày xuất: ${formattedDate}`]);
      worksheetData.push([`Người xuất: ${user}`]);
      worksheetData.push([`Chi nhánh: ${this.selectedBranch}`]);
      worksheetData.push([`Tổng khách hàng: ${this.totalCustomers.toLocaleString()}`]);
      worksheetData.push([]);
      worksheetData.push(headers);
  
      data.forEach(item => {
        worksheetData.push([
          item.customer,
          item.branch,
          item.nationality,
          item.returningTimes,
          item.loyaltyLevel,
          item.favoriteService,
          item.favoriteGoods,
        ]);
      });
  
      const ws = XLSX.utils.aoa_to_sheet(worksheetData);
      const mergeCount = headers.length - 1;
  
      ws['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: mergeCount } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: mergeCount } },
        { s: { r: 2, c: 0 }, e: { r: 2, c: mergeCount } },
        { s: { r: 3, c: 0 }, e: { r: 3, c: mergeCount } },
        { s: { r: 4, c: 0 }, e: { r: 4, c: mergeCount } },
      ];
  
      // Style cho phần thông tin đầu
      for (let i = 0; i <= 4; i++) {
        const cell = ws[`A${i + 1}`];
        if (cell) {
          cell.s = {
            font: { bold: true, sz: i === 0 ? 16 : 12 },
            alignment: { horizontal: 'left' },
          };
        }
      }
  
      // Style tiêu đề bảng (có viền)
      headers.forEach((_, colIndex) => {
        const cellAddress = XLSX.utils.encode_cell({ r: 6, c: colIndex });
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
  
      // Style dữ liệu bảng (có viền)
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
  
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Báo cáo');
      XLSX.writeFile(wb, 'BaoCaoKhachHang.xlsx');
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

  onBranchChange(value: string) {
    this.selectedBranch = value;
    this.filterData();
  }

  settings: any = {
    actions: { add: false, edit: false, delete: false, position: 'right', columnTitle: 'Hành động' },
    pager: { display: true, perPage: 15 },
    columns: {
      customer: { title: 'Tên khách hàng', type: 'string' },
      branch: { title: 'Chi nhánh', type: 'string' },
      nationality: { title: 'Quốc tịch', type: 'string' },
      returningTimes: { title: 'Số lần quay lại', type: 'number' },
      loyaltyLevel: { title: 'Phân loại khách hàng', type: 'string' },
      favoriteService: { title: 'Dịch vụ yêu thích', type: 'string' },
      favoriteGoods: { title: 'Hàng hóa thường dùng', type: 'string' },
    },
  };
}