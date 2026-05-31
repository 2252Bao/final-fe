import { Component, OnInit } from '@angular/core';
import { NbToastrService } from '@nebular/theme';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { PhotelApiService } from '../../services/photels-api.service';

// ======= local types for this component =======
type PredictReq = {
  Branch: string; // có thể là provinceCode hoặc branchCode
  Month: number;
  Day: number;
  Season: number; // 1..4
};

type PredictRes = {
  predicted: number; // 0..1
};

type TileStatus = 'danger' | 'warning' | 'success';
type SeasonName = 'Xuân' | 'Hạ' | 'Thu' | 'Đông';

type SeasonStat = {
  season: 1 | 2 | 3 | 4;
  name: SeasonName;
  percent: number; // 0..100
  status: TileStatus;
  label: string;
};

type MonthStat = {
  month: number; // 1..12
  percent: number;
  status: TileStatus;
  seasonName: SeasonName;
};

type SelectMode = 'BRANCH' | 'PROVINCE';
type ProvinceOption = { code: string; name: string };
type BranchOption = { code: string; name: string; active: boolean };

@Component({
  selector: 'ngx-national-occupancy',
  templateUrl: './national-occupancy.component.html',
  styleUrls: ['./national-occupancy.component.scss'],
})
export class NationalOccupancyComponent implements OnInit {
  constructor(private toast: NbToastrService, private photelApi: PhotelApiService) {}

  // ✅ 7 tỉnh theo yêu cầu
  provinces: ProvinceOption[] = [
    { code: 'KH', name: 'Khánh Hòa' },
    { code: 'HP', name: 'Hải Phòng' },
    { code: 'BD', name: 'Bình Dương' },
    { code: 'HCM', name: 'TP. Hồ Chí Minh' },
    { code: 'DN', name: 'Đà Nẵng' },
    { code: 'CT', name: 'Cần Thơ' },
    { code: 'HN', name: 'Hà Nội' },
  ];

  branches: BranchOption[] = [];
  loadingBranches = false;

  selectMode: SelectMode = 'PROVINCE';

  // ✅ dùng chung cho predict (provinceCode hoặc branchCode)
  branch = 'HN';

  // vùng 3
  detail = {
    Month: 2,
    Day: 18,
  };

  seasonStats: SeasonStat[] = [];
  monthStats: MonthStat[] = [];
  detailResult: PredictRes | null = null;

  loadingAll = false;
  loadingSeason = false;
  loadingMonth = false;
  loadingDetail = false;

  private seasonNameMap: Record<1 | 2 | 3 | 4, SeasonName> = {
    1: 'Xuân',
    2: 'Hạ',
    3: 'Thu',
    4: 'Đông',
  };

  seasonName(season: 1 | 2 | 3 | 4): SeasonName {
    return this.seasonNameMap[season];
  }

  async ngOnInit(): Promise<void> {
    await this.loadActiveBranches();
    this.setDefaultSelectionByMode(this.selectMode);
    await this.refreshAll();
  }

  // =========================
  // Load branches (active=true)
  // =========================
  async loadActiveBranches(): Promise<void> {
    this.loadingBranches = true;
    try {
      const params = {
        page: 1,
        pageSize: 100,
        SortBy: 'DateCreate',
        SortDesc: 'true',
      };

      const res: any = await this.photelApi
        .searchBranch(params)
        .pipe(
          catchError((err) => {
            console.error('searchBranch error:', err);
            return of(null);
          }),
        )
        .toPromise();

      // response bạn đưa: { totalItems, page, pageSize, totalPages, data: [...] }
      const data = res?.data ?? res?.Data ?? res?.result?.data ?? [];
      const list = Array.isArray(data) ? data : [];

      const mapped: BranchOption[] = list.map((b: any) => ({
        code: String(b.branchCode ?? b.BranchCode ?? '').trim(),
        name: String(b.branchName ?? b.BranchName ?? '').trim() || '(no name)',
        active: Boolean(b.active ?? b.Active),
      }));

      this.branches = mapped.filter((x) => x.code && x.active === true);

      if (this.selectMode === 'BRANCH') {
        this.setDefaultSelectionByMode('BRANCH');
      }
    } finally {
      this.loadingBranches = false;
    }
  }

  // =========================
  // UI handlers
  // =========================
  async onModeChanged(mode: SelectMode) {
    this.selectMode = mode;

    if (mode === 'BRANCH' && this.branches.length === 0) {
      await this.loadActiveBranches();
    }

    this.setDefaultSelectionByMode(mode);
    await this.refreshAll();
  }

  async onTargetChanged(value: string) {
    this.branch = value;
    await this.refreshAll();
  }

  private setDefaultSelectionByMode(mode: SelectMode) {
    if (mode === 'PROVINCE') {
      const hasHN = this.provinces.find((p) => p.code === 'HN');
      this.branch = hasHN ? 'HN' : this.provinces[0]?.code ?? '';
      return;
    }
    this.branch = this.branches[0]?.code ?? '';
  }

  // ========= UI helpers =========
  get targetLabel(): string {
    if (this.selectMode === 'PROVINCE') {
      const found = this.provinces.find((p) => p.code === this.branch);
      return found ? `${found.name} (${found.code})` : this.branch;
    }
    const foundB = this.branches.find((b) => b.code === this.branch);
    return foundB ? `${foundB.name} (${foundB.code})` : this.branch;
  }

  get detailSeason(): 1 | 2 | 3 | 4 {
    return this.seasonFromMonth(this.detail.Month);
  }

  get detailSeasonName(): SeasonName {
    return this.seasonName(this.detailSeason);
  }

  get detailPercent(): number {
    const p = this.detailResult?.predicted ?? 0;
    return this.clamp(p * 100, 0, 100);
  }

  get detailLevelLabel(): string {
    return this.levelLabel(this.detailPercent);
  }

  get detailLevelStatus(): TileStatus {
    return this.levelStatus(this.detailPercent);
  }

  // ========= Actions =========
  async refreshAll() {
    const err = this.validateBranchAndDetail();
    if (err) {
      this.toast.warning(err, 'Thiếu dữ liệu');
      return;
    }

    this.loadingAll = true;
    this.loadingSeason = true;
    this.loadingMonth = true;
    this.loadingDetail = true;

    try {
      await Promise.all([this.loadSeasonStats(), this.loadMonthStats(), this.loadDetailPredict()]);
      this.toast.success('Đã cập nhật dữ liệu.', 'Thành công');
    } catch (e) {
      console.error(e);
      this.toast.danger('Không thể tải dữ liệu từ server.', 'Lỗi');
    } finally {
      this.loadingAll = false;
      this.loadingSeason = false;
      this.loadingMonth = false;
      this.loadingDetail = false;
    }
  }

  async onPredictDetail() {
    const err = this.validateBranchAndDetail();
    if (err) {
      this.toast.warning(err, 'Thiếu dữ liệu');
      return;
    }

    this.loadingDetail = true;
    this.detailResult = null;

    try {
      const req: PredictReq = {
        Branch: this.branch,
        Month: this.detail.Month,
        Day: this.detail.Day,
        Season: this.seasonFromMonth(this.detail.Month),
      };

      this.detailResult = await this.predictApi(req);
      this.toast.success('Đã dự đoán theo ngày.', 'OK');
    } finally {
      this.loadingDetail = false;
    }
  }

  resetDetail() {
    this.detail = { Month: 2, Day: 18 };
    this.detailResult = null;
  }

  // ========= Load vùng 1/2/3 =========
  private async loadSeasonStats() {
    const baseDay = 15;
    const baseMonth = 6;
    const seasons: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];

    const results = await Promise.all(
      seasons.map((season) =>
        this.predictApi({
          Branch: this.branch,
          Month: baseMonth,
          Day: baseDay,
          Season: season,
        }),
      ),
    );

    this.seasonStats = results.map((r, idx) => {
      const season = seasons[idx];
      const percent = this.clamp(r.predicted * 100, 0, 100);
      return {
        season,
        name: this.seasonName(season),
        percent,
        status: this.levelStatus(percent),
        label: this.levelLabel(percent),
      };
    });
  }

  private async loadMonthStats() {
    const baseDay = 15;
    const months = Array.from({ length: 12 }, (_, i) => i + 1);

    const results = await Promise.all(
      months.map((month) =>
        this.predictApi({
          Branch: this.branch,
          Month: month,
          Day: baseDay,
          Season: this.seasonFromMonth(month),
        }),
      ),
    );

    this.monthStats = results.map((r, idx) => {
      const month = months[idx];
      const percent = this.clamp(r.predicted * 100, 0, 100);
      const season = this.seasonFromMonth(month);
      return {
        month,
        percent,
        status: this.levelStatus(percent),
        seasonName: this.seasonName(season),
      };
    });
  }

  private async loadDetailPredict() {
    const req: PredictReq = {
      Branch: this.branch,
      Month: this.detail.Month,
      Day: this.detail.Day,
      Season: this.seasonFromMonth(this.detail.Month),
    };
    this.detailResult = await this.predictApi(req);
  }

  private validateBranchAndDetail(): string | null {
    if (!this.branch?.trim()) {
      return this.selectMode === 'BRANCH' ? 'Vui lòng chọn chi nhánh.' : 'Vui lòng chọn tỉnh/thành.';
    }
    if (this.detail.Month < 1 || this.detail.Month > 12) return 'Tháng phải trong khoảng 1–12.';
    if (this.detail.Day < 1 || this.detail.Day > 31) return 'Ngày phải trong khoảng 1–31.';
    return null;
  }

  // =====================================================
  // ✅ ONE API FOR ALL: POST /api/ai/predict-occupancy
  // Branch có thể là provinceCode hoặc branchCode
  // =====================================================
  private async predictApi(req: PredictReq): Promise<PredictRes> {
    const res: any = await this.photelApi
      .predictOccupancy({
        branch: req.Branch,
        month: req.Month,
        day: req.Day,
        season: String(req.Season), // BE đang nhận season string "1".."4"
      })
      .pipe(
        catchError((err) => {
          console.error('predictOccupancy error:', err);
          return of(null);
        }),
      )
      .toPromise();

    // BE trả: { predictedValue: 0.56, type, description }
    const predictedRaw = res?.predictedValue ?? res?.PredictedValue ?? 0;
    const predicted = Number(predictedRaw);

    return { predicted: isFinite(predicted) ? predicted : 0 };
  }

  // ========= Small helpers =========
  private seasonFromMonth(month: number): 1 | 2 | 3 | 4 {
    return Math.ceil(month / 3) as 1 | 2 | 3 | 4;
  }

  private clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
  }

  private levelLabel(percent: number): string {
    if (percent < 35) return 'Thấp';
    if (percent < 70) return 'Trung bình';
    return 'Cao';
  }

  private levelStatus(percent: number): TileStatus {
    if (percent < 35) return 'danger';
    if (percent < 70) return 'warning';
    return 'success';
  }
}
