import { Component, OnInit } from '@angular/core';
import { NbToastrService } from '@nebular/theme';
import * as XLSX from 'xlsx';
import { PhotelApiService } from '../../services/photels-api.service';

type TileStatus = 'danger' | 'warning' | 'success';

// ====== API types ======
type GetOccupancyDataResponse = {
  total: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  data: Array<{
    branch: string;
    month: number;
    day: number;
    season: number;
    occupancyRate: number; // 0..100 or 0..1 (tùy API)
  }>;
};

type BookingServiceFlags = {
  s_airport_pickup: number;
  s_gym_card: number;
  s_lunch_buffet: number;
  s_swimming: number;
  s_sauna: number;
  s_motorbike_rent: number;
  s_cleaning: number;
  s_laundry: number;
  s_massage: number;
  s_karaoke: number;
  s_dinner_buffet: number;
  s_tour_car: number;
  s_speedboat: number;
  s_seafood_buffet: number;
  s_monthly_swim: number;
};

type GetBookingDataResponse = {
  totalItems?: number;
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  data: Array<{
    branchCode: string;
    roomTypeCode: string;
    adultCount: number;
    childCount: number;
    nightCount: number;
    month: number;
    isWeekend: number; // 0/1
  } & Partial<BookingServiceFlags>>;
};

// ====== TABLE ROW TYPES ======
export type OccupancyRow = {
  Branch: string;
  Month: number;
  Day: number;
  Season: number; // 1..4
  OccupancyRate: number; // 0..1
};

export type BookingTrainRow = {
  BranchCode: string;
  RoomTypeCode: string;
  AdultCount: number;
  ChildCount: number;
  NightCount: number;
  Month: number;
  IsWeekend: number; // 0/1
} & BookingServiceFlags;

@Component({
  selector: 'ngx-training-data',
  templateUrl: './training-data.component.html',
  styleUrls: ['./training-data.component.scss'],
})
export class TrainingDataComponent implements OnInit {
  constructor(private toast: NbToastrService, private photelApi: PhotelApiService) {}

  // ====== Expected headers ======
  private OCC_HEADERS = ['Branch', 'Month', 'Day', 'Season', 'OccupancyRate'];

  private BOOK_HEADERS = [
    'BranchCode',
    'RoomTypeCode',
    'AdultCount',
    'ChildCount',
    'NightCount',
    'Month',
    'IsWeekend',
    's_airport_pickup',
    's_gym_card',
    's_lunch_buffet',
    's_swimming',
    's_sauna',
    's_motorbike_rent',
    's_cleaning',
    's_laundry',
    's_massage',
    's_karaoke',
    's_dinner_buffet',
    's_tour_car',
    's_speedboat',
    's_seafood_buffet',
    's_monthly_swim',
  ];

  private BOOK_SERVICE_KEYS: Array<keyof BookingServiceFlags> = [
    's_airport_pickup',
    's_gym_card',
    's_lunch_buffet',
    's_swimming',
    's_sauna',
    's_motorbike_rent',
    's_cleaning',
    's_laundry',
    's_massage',
    's_karaoke',
    's_dinner_buffet',
    's_tour_car',
    's_speedboat',
    's_seafood_buffet',
    's_monthly_swim',
  ];

  // ====== UI state ======
  activeTabIndex = 0;

  // ====== Data (from API) ======
  occData: OccupancyRow[] = [];
  occLastUpdated = '';

  bookingData: BookingTrainRow[] = [];
  bookingLastUpdated = '';

  // Upload mode
  private pendingUploadMode: 'RESET' | 'ADD' = 'ADD';
  private pendingTarget: 'OCC' | 'BOOK' = 'OCC';

  // Loading
  isBusy = false;
  loadingOcc = false;
  loadingBook = false;

  // Busy text per tab
  busyTextOcc = '';
  busyTextBook = '';

  // ====== Tables ======
  occTableSettings = {
    actions: false,
    hideSubHeader: true,
    columns: {
      Branch: { title: 'Branch', type: 'string' },
      Month: { title: 'Tháng', type: 'number' },
      Day: { title: 'Ngày', type: 'number' },
      Season: { title: 'Mùa', type: 'number' },
      OccupancyRate: {
        title: 'Tỉ lệ',
        type: 'html',
        valuePrepareFunction: (val: any) => {
          const n = Number(val ?? 0);
          const pct = Math.max(0, Math.min(100, n * 100));
          return `<b>${pct.toFixed(2)}%</b>`;
        },
      },
    },
  };

  private ynCell = (val: any) => (Number(val ?? 0) ? '✅ 1' : '— 0');

  bookingTableSettings = {
    actions: false,
    hideSubHeader: true,
    columns: {
      BranchCode: { title: 'Branch', type: 'string' },
      RoomTypeCode: { title: 'RoomType', type: 'string' },
      AdultCount: { title: 'Adult', type: 'number' },
      ChildCount: { title: 'Child', type: 'number' },
      NightCount: { title: 'Night', type: 'number' },
      Month: { title: 'Month', type: 'number' },
      IsWeekend: { title: 'Weekend', type: 'html', valuePrepareFunction: (v: any) => (Number(v) ? '✅ 1' : '— 0') },

      s_airport_pickup: { title: 'Airport', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_gym_card: { title: 'Gym', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_lunch_buffet: { title: 'Lunch', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_swimming: { title: 'Swim', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_sauna: { title: 'Sauna', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_motorbike_rent: { title: 'Bike', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_cleaning: { title: 'Cleaning', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_laundry: { title: 'Laundry', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_massage: { title: 'Massage', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_karaoke: { title: 'Karaoke', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_dinner_buffet: { title: 'Dinner', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_tour_car: { title: 'TourCar', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_speedboat: { title: 'Speedboat', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_seafood_buffet: { title: 'Seafood', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
      s_monthly_swim: { title: 'MonthlySwim', type: 'html', valuePrepareFunction: (v: any) => this.ynCell(v) },
    },
  };

  // ====== quick stats ======
  get occCount() {
    return this.occData?.length ?? 0;
  }
  get bookingCount() {
    return this.bookingData?.length ?? 0;
  }

  ngOnInit(): void {
    this.refreshAllFromApi();
  }

  // ====== Tab change ======
  onTabChange(event: any) {
    const title = String(event?.tabTitle ?? '').toLowerCase();
    if (title.includes('lấp đầy') || title.includes('occupancy')) this.activeTabIndex = 0;
    else this.activeTabIndex = 1;
  }

  // ====== Load ALL for tables ======
  async refreshAllFromApi() {
    this.isBusy = true;
    this.busyTextOcc = '';
    this.busyTextBook = '';
    try {
      await Promise.all([this.loadOccupancyFromApi(true), this.loadBookingFromApi(true)]);
      this.toast.success('Đã tải toàn bộ dữ liệu train từ API ✅', 'OK');
    } catch (e: any) {
      console.error(e);
      this.toast.danger(e?.message || 'Không tải được dữ liệu từ API', 'Lỗi');
    } finally {
      this.isBusy = false;
      this.busyTextOcc = '';
      this.busyTextBook = '';
    }
  }

  /**
   * ✅ Load Occupancy
   * - all=true => lấy toàn bộ
   */
  async loadOccupancyFromApi(all: boolean = true) {
    this.loadingOcc = true;
    try {
      // all=true => API sẽ trả full, không cần pageSize=1000 nữa
      const res: any = await this.photelApi.getOccupancyData({ page: 1, pageSize: 50, all }).toPromise();
      const body = res as GetOccupancyDataResponse;

      const rows: OccupancyRow[] = (body?.data ?? []).map((x) => {
        // normalize: nếu API trả 0..100 thì /100; nếu trả 0..1 thì giữ
        const raw = Number(x.occupancyRate ?? 0);
        const norm = raw > 1 ? raw / 100 : raw;

        return {
          Branch: String(x.branch ?? '').trim(),
          Month: Number(x.month ?? 0),
          Day: Number(x.day ?? 0),
          Season: Number(x.season ?? 0),
          OccupancyRate: Number(this.clamp01(norm).toFixed(6)),
        };
      });

      this.occData = rows;
      this.occLastUpdated = new Date().toISOString();
    } finally {
      this.loadingOcc = false;
    }
  }

  /**
   * ✅ Load Booking
   * - all=true => lấy toàn bộ
   */
  async loadBookingFromApi(all: boolean = true) {
    this.loadingBook = true;
    try {
      // getAiBookingData(page, pageSize, all) -> dùng all=true để lấy full
      const res: any = await this.photelApi.getAiBookingData(1, 50, all).toPromise();
      const body = res as GetBookingDataResponse;

      const rows: BookingTrainRow[] = (body?.data ?? []).map((x) => {
        const base = {
          BranchCode: String(x.branchCode ?? '').trim(),
          RoomTypeCode: String(x.roomTypeCode ?? '').trim(),
          AdultCount: this.toNonNegInt(x.adultCount),
          ChildCount: this.toNonNegInt(x.childCount),
          NightCount: this.toNonNegInt(x.nightCount),
          Month: Number(x.month ?? 0),
          IsWeekend: this.to01(x.isWeekend),
        };
        const flags = this.makeFlagsFromAny(x);
        return { ...base, ...flags };
      });

      this.bookingData = rows;
      this.bookingLastUpdated = new Date().toISOString();
    } finally {
      this.loadingBook = false;
    }
  }

  // =========================
  // ✅ NÚT "Tải dữ liệu" => DOWNLOAD EXCEL FULL TRAIN DATA (và load ALL trước khi download)
  // =========================
  async downloadTrainingExcel(target: 'OCC' | 'BOOK') {
    this.isBusy = true;
    this.busyTextOcc = '';
    this.busyTextBook = '';

    try {
      if (target === 'OCC') {
        this.busyTextOcc = 'Đang lấy toàn bộ Occupancy train data...';
        await this.loadOccupancyFromApi(true);

        this.busyTextOcc = 'Đang tạo file Excel...';
        this.downloadExcelFromRows(
          'OCC',
          this.occData,
          'occupancy_training_full.xlsx',
          'TRAIN DATA (Occupancy) — Dữ liệu bắt đầu từ dòng 3. OccupancyRate đang là 0..1.'
        );

        this.toast.success('Đã tải Excel Occupancy ✅', 'OK');
      } else {
        this.busyTextBook = 'Đang lấy toàn bộ Booking train data...';
        await this.loadBookingFromApi(true);

        this.busyTextBook = 'Đang tạo file Excel...';
        this.downloadExcelFromRows(
          'BOOK',
          this.bookingData,
          'booking_training_full.xlsx',
          'TRAIN DATA (Booking) — Dữ liệu bắt đầu từ dòng 3. Các cột s_* là 0/1.'
        );

        this.toast.success('Đã tải Excel Booking ✅', 'OK');
      }
    } catch (e: any) {
      console.error(e);
      this.toast.danger(e?.message || 'Tải Excel thất bại', 'Lỗi');
    } finally {
      this.isBusy = false;
      this.busyTextOcc = '';
      this.busyTextBook = '';
    }
  }

  private downloadExcelFromRows(target: 'OCC' | 'BOOK', rows: any[], filename: string, instruction: string) {
    const headers = target === 'OCC' ? this.OCC_HEADERS : this.BOOK_HEADERS;

    const ws = this.buildTemplateSheet(headers, instruction);

    // Row1 instruction, Row2 headers, Row3+ data => origin A3
    XLSX.utils.sheet_add_json(ws, rows as any[], { header: headers, skipHeader: true, origin: 'A3' });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    this.downloadBlob(new Blob([out], { type: 'application/octet-stream' }), filename);
  }

  // =========================
  // ✅ Download template generated by XLSX (with 1 instruction cell)
  // =========================
  downloadTemplate(target: 'OCC' | 'BOOK') {
    const headers = target === 'OCC' ? this.OCC_HEADERS : this.BOOK_HEADERS;
    const fileName = target === 'OCC' ? 'occupancy_template.xlsx' : 'booking_train_template.xlsx';

    const instruction =
      target === 'OCC'
        ? 'HƯỚNG DẪN: Nhập dữ liệu từ dòng 3 trở đi. OccupancyRate có thể nhập 0..1 hoặc 0..100 (sẽ tự chuẩn hóa). Không đổi tên/cột.'
        : 'HƯỚNG DẪN: Nhập dữ liệu từ dòng 3 trở đi. Các cột s_* nhập 0 hoặc 1. Không đổi tên/cột.';

    const ws = this.buildTemplateSheet(headers, instruction);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    this.downloadBlob(new Blob([out], { type: 'application/octet-stream' }), fileName);
  }

  private buildTemplateSheet(headers: string[], instruction: string): XLSX.WorkSheet {
    const aoa: any[][] = [];
    aoa.push([instruction]); // row1
    aoa.push(headers); // row2
    aoa.push(new Array(headers.length).fill('')); // row3 sample blank

    const ws = XLSX.utils.aoa_to_sheet(aoa);

    const lastCol = headers.length - 1;
    ws['!merges'] = ws['!merges'] || [];
    ws['!merges'].push({ s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } });

    (ws as any)['!freeze'] = { xSplit: 0, ySplit: 2 };

    ws['!cols'] = headers.map((h) => ({ wch: Math.max(12, Math.min(28, String(h).length + 4)) }));

    return ws;
  }

  // =========================
  // Upload Excel (Reset/Add) -> CALL API -> MERGE&TRAIN -> RELOAD GET (ALL)
  // =========================
  triggerUpload(target: 'OCC' | 'BOOK', mode: 'RESET' | 'ADD', inputEl: HTMLInputElement) {
    this.pendingTarget = target;
    this.pendingUploadMode = mode;
    inputEl.value = '';
    inputEl.click();
  }

  async onFileSelected(evt: Event) {
    const input = evt.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.isBusy = true;
    this.busyTextOcc = '';
    this.busyTextBook = '';

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const sheetName = wb.SheetNames?.[0];
      if (!sheetName) throw new Error('File Excel không có sheet.');

      const ws = wb.Sheets[sheetName];

      // template có dòng hướng dẫn => header ở dòng 2
      const header2d = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false }) as any[][];
      const headerRow = header2d?.[1] ?? [];
      const header = headerRow.map((x) => String(x ?? '').trim()).filter(Boolean);

      if (this.pendingTarget === 'OCC') {
        this.assertHeaderExact(header, this.OCC_HEADERS);
        const json = XLSX.utils.sheet_to_json(ws, { defval: null, range: 1 }) as any[];
        const rows = this.mapAndValidateOccupancy(json);

        await this.submitOccRowsToApi(rows, this.pendingUploadMode);
        this.toast.success('Đã cập nhật Occupancy + train model ✅', 'OK');
        await this.loadOccupancyFromApi(true);
      } else {
        this.assertHeaderExact(header, this.BOOK_HEADERS);
        const json = XLSX.utils.sheet_to_json(ws, { defval: null, range: 1 }) as any[];
        const rows = this.mapAndValidateBooking(json);

        await this.submitBookRowsToApi(rows, this.pendingUploadMode);
        this.toast.success('Đã cập nhật Booking + train model ✅', 'OK');
        await this.loadBookingFromApi(true);
      }
    } catch (e: any) {
      console.error(e);
      this.toast.danger(e?.message || 'Upload thất bại', 'Lỗi');
    } finally {
      this.isBusy = false;
      this.busyTextOcc = '';
      this.busyTextBook = '';
      (evt.target as HTMLInputElement).value = '';
    }
  }

  private async submitOccRowsToApi(rows: OccupancyRow[], mode: 'RESET' | 'ADD') {
    this.busyTextOcc = mode === 'RESET' ? 'Đang upload reset Occupancy...' : 'Đang add Occupancy...';

    if (mode === 'RESET') {
      await this.photelApi.uploadAllOccupancyData(rows).toPromise();
    } else {
      await this.photelApi.addOccupancyData(rows).toPromise();
    }

    this.busyTextOcc = 'Đang merge & train Occupancy...';
    await this.photelApi.mergeAndTrainOccupancy().toPromise();
    this.busyTextOcc = '';
  }

  private async submitBookRowsToApi(rows: BookingTrainRow[], mode: 'RESET' | 'ADD') {
    this.busyTextBook = mode === 'RESET' ? 'Đang upload reset Booking...' : 'Đang add Booking...';

    if (mode === 'RESET') {
      await this.photelApi.uploadAllBookingData(rows).toPromise();
    } else {
      await this.photelApi.addBookingData(rows).toPromise();
    }

    this.busyTextBook = 'Đang merge & train Booking...';
    await this.photelApi.mergeAndTrainBooking().toPromise();
    this.busyTextBook = '';
  }

  // =========================
  // Đồng bộ: export từ DB -> merge&train -> reload GET (ALL)
  // =========================
  async syncFromDb(target: 'OCC' | 'BOOK') {
    this.isBusy = true;
    this.busyTextOcc = '';
    this.busyTextBook = '';

    try {
      if (target === 'OCC') {
        this.busyTextOcc = 'Đang export Occupancy từ DB...';
        await this.photelApi.exportOccupancyTrainingData().toPromise();

        this.busyTextOcc = 'Đang merge & train Occupancy...';
        await this.photelApi.mergeAndTrainOccupancy().toPromise();

        this.toast.success('Đồng bộ Occupancy + train xong ✅', 'OK');
        await this.loadOccupancyFromApi(true);
      } else {
        this.busyTextBook = 'Đang export Booking từ DB...';
        await this.photelApi.exportBookingTrainingData().toPromise();

        this.busyTextBook = 'Đang merge & train Booking...';
        await this.photelApi.mergeAndTrainBooking().toPromise();

        this.toast.success('Đồng bộ Booking + train xong ✅', 'OK');
        await this.loadBookingFromApi(true);
      }
    } catch (e: any) {
      console.error(e);
      this.toast.danger(e?.message || 'Đồng bộ thất bại', 'Lỗi');
    } finally {
      this.isBusy = false;
      this.busyTextOcc = '';
      this.busyTextBook = '';
    }
  }

  // =========================
  // Validations / mapping
  // =========================
  private assertHeaderExact(fileHeader: string[], expected: string[]) {
    const a = fileHeader.map((x) => x.trim());
    const b = expected.map((x) => x.trim());
    const sameLen = a.length === b.length;
    const sameOrder = sameLen && a.every((v, i) => v === b[i]);
    if (!sameOrder) {
      throw new Error(`File không đúng template.\nCần header: ${b.join(', ')}\nHeader file: ${a.join(', ')}`);
    }
  }

  private mapAndValidateOccupancy(raw: any[]): OccupancyRow[] {
    if (!raw?.length) throw new Error('File không có dữ liệu.');

    const errors: string[] = [];
    const rows: OccupancyRow[] = [];

    raw.forEach((r, idx) => {
      const rowNo = idx + 3;

      const Branch = String(r.Branch ?? '').trim();
      const Month = Number(r.Month);
      const Day = Number(r.Day);
      const Season = Number(r.Season);
      let OccupancyRate = Number(r.OccupancyRate);

      if (!Branch) errors.push(`Dòng ${rowNo}: Branch rỗng`);
      if (!Number.isFinite(Month) || Month < 1 || Month > 12) errors.push(`Dòng ${rowNo}: Month phải 1..12`);
      if (!Number.isFinite(Day) || Day < 1 || Day > 31) errors.push(`Dòng ${rowNo}: Day phải 1..31`);
      if (!Number.isFinite(Season) || Season < 1 || Season > 4) errors.push(`Dòng ${rowNo}: Season phải 1..4`);
      if (!Number.isFinite(OccupancyRate)) errors.push(`Dòng ${rowNo}: OccupancyRate không hợp lệ`);

      // accept 0..100 -> normalize
      if (Number.isFinite(OccupancyRate) && OccupancyRate > 1) OccupancyRate = OccupancyRate / 100;
      if (Number.isFinite(OccupancyRate) && (OccupancyRate < 0 || OccupancyRate > 1)) {
        errors.push(`Dòng ${rowNo}: OccupancyRate phải 0..1 (hoặc 0..100)`);
      }

      rows.push({
        Branch,
        Month,
        Day,
        Season,
        OccupancyRate: this.clamp01(OccupancyRate),
      });
    });

    if (errors.length) {
      throw new Error(
        `Dữ liệu sai format:\n- ${errors.slice(0, 12).join('\n- ')}${errors.length > 12 ? '\n- ...' : ''}`
      );
    }
    return rows;
  }

  private mapAndValidateBooking(raw: any[]): BookingTrainRow[] {
    if (!raw?.length) throw new Error('File không có dữ liệu.');

    const errors: string[] = [];
    const rows: BookingTrainRow[] = [];

    raw.forEach((r, idx) => {
      const rowNo = idx + 3;

      const BranchCode = String(r.BranchCode ?? '').trim();
      const RoomTypeCode = String(r.RoomTypeCode ?? '').trim();

      const AdultCount = this.toNonNegInt(r.AdultCount);
      const ChildCount = this.toNonNegInt(r.ChildCount);
      const NightCount = this.toNonNegInt(r.NightCount);
      const Month = Number(r.Month ?? 0);
      const IsWeekend = this.to01(r.IsWeekend);

      if (!BranchCode) errors.push(`Dòng ${rowNo}: BranchCode rỗng`);
      if (!RoomTypeCode) errors.push(`Dòng ${rowNo}: RoomTypeCode rỗng`);
      if (!Number.isFinite(Month) || Month < 1 || Month > 12) errors.push(`Dòng ${rowNo}: Month phải 1..12`);

      const flags = this.makeFlagsFromAny(r);

      this.BOOK_SERVICE_KEYS.forEach((k) => {
        const v = (flags as any)[k];
        if (![0, 1].includes(v)) errors.push(`Dòng ${rowNo}: ${String(k)} phải là 0 hoặc 1`);
      });

      rows.push({
        BranchCode,
        RoomTypeCode,
        AdultCount,
        ChildCount,
        NightCount,
        Month,
        IsWeekend,
        ...flags,
      });
    });

    if (errors.length) {
      throw new Error(
        `Dữ liệu sai format:\n- ${errors.slice(0, 12).join('\n- ')}${errors.length > 12 ? '\n- ...' : ''}`
      );
    }
    return rows;
  }

  // =========================
  // Helpers
  // =========================
  pctStatus(pct: number): TileStatus {
    if (pct < 35) return 'danger';
    if (pct < 70) return 'warning';
    return 'success';
  }

  fmtTime(iso: string): string {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return `${d.toLocaleDateString('vi-VN')} ${d.toLocaleTimeString('vi-VN')}`;
  }

  private clamp01(n: number): number {
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(1, n));
  }

  private to01(v: any): number {
    const n = Number(v ?? 0);
    return n ? 1 : 0;
  }

  private toNonNegInt(v: any): number {
    const n = Number(v ?? 0);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.trunc(n));
  }

  private makeFlagsFromAny(anyObj: any): BookingServiceFlags {
    const out: any = {};
    this.BOOK_SERVICE_KEYS.forEach((k) => (out[k] = this.to01(anyObj?.[k])));
    return out as BookingServiceFlags;
  }

  private downloadBlob(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
