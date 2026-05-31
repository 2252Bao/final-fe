import { Component, OnInit } from '@angular/core';
import { NbToastrService } from '@nebular/theme';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { PhotelApiService, ChatConfigRequest, ChatConfigResponse } from '../../services/photels-api.service';

type AddressConfig = {
  Form_of_address_AI: string;
  Default_form_of_address_Cus: string;
  Confidence: number;        // 0..1
  Link_tham_khao: string[];  // list link
  updatedAt?: string;        // FE-only
};

@Component({
  selector: 'ngx-address-config',
  templateUrl: './address-config.component.html',
  styleUrls: ['./address-config.component.scss'],
})
export class AddressConfigComponent implements OnInit {
  constructor(private toast: NbToastrService, private photelApi: PhotelApiService) {}

  loading = false;
  saving = false;

  // form model (default)
  model: AddressConfig = {
    Form_of_address_AI: 'Chị',
    Default_form_of_address_Cus: 'Em',
    Confidence: 0.6,
    Link_tham_khao: [],
    updatedAt: undefined,
  };

  // UI helpers
  confidenceInput = '0.6'; // giữ string để nhập 0,6 cũng ok
  newLink = '';

  get updatedAtText(): string {
    const t = this.model.updatedAt;
    if (!t) return '—';
    const d = new Date(t);
    if (Number.isNaN(d.getTime())) return '—';
    return `${d.toLocaleDateString('vi-VN')} ${d.toLocaleTimeString('vi-VN')}`;
  }

  ngOnInit(): void {
    this.load();
  }

  // ======================
  // GET: api/chat-config
  // ======================
  async load() {
    this.loading = true;
    try {
      const res = await this.photelApi
        .getChatConfig()
        .pipe(
          catchError((err) => {
            console.error('getChatConfig error:', err);
            return of(null);
          }),
        )
        .toPromise();

      if (!res) {
        this.toast.danger('Không load được cấu hình.', 'Lỗi');
        return;
      }

      // map BE -> FE model
      this.model = {
        Form_of_address_AI: (res.aiAddress ?? '').trim(),
        Default_form_of_address_Cus: (res.customerAddress ?? '').trim(),
        Confidence: this.clamp01(Number(res.defaultConfidence ?? 0)),
        Link_tham_khao: Array.isArray(res.referenceLinks) ? res.referenceLinks.filter(Boolean) : [],
        updatedAt: new Date().toISOString(), // BE không trả updatedAt -> FE tự set
      };

      this.confidenceInput = String(this.model.Confidence);
      this.toast.success('Đã tải cấu hình.', 'OK');
    } finally {
      this.loading = false;
    }
  }

  // ======================
  // POST: api/chat-config
  // ======================
  async save() {
    const err = this.validate();
    if (err) {
      this.toast.warning(err, 'Thiếu dữ liệu');
      return;
    }

    this.saving = true;
    try {
      // normalize confidence input (accept "0,6")
      const conf = this.parseConfidence(this.confidenceInput);
      this.model.Confidence = this.clamp01(conf);

      this.model.Link_tham_khao = (this.model.Link_tham_khao || [])
        .map((x) => String(x || '').trim())
        .filter(Boolean);

      const req: ChatConfigRequest = {
        aiAddress: this.model.Form_of_address_AI.trim(),
        customerAddress: this.model.Default_form_of_address_Cus.trim(),
        defaultConfidence: this.model.Confidence,
        referenceLinks: this.model.Link_tham_khao,
      };

      const res: any = await this.photelApi
        .updateChatConfig(req)
        .pipe(
          catchError((err) => {
            console.error('updateChatConfig error:', err);
            return of(null);
          }),
        )
        .toPromise();

      if (!res) {
        this.toast.danger('Lưu cấu hình thất bại.', 'Lỗi');
        return;
      }

      this.model.updatedAt = new Date().toISOString();
      this.toast.success('Đã cập nhật config ✅', 'OK');
    } finally {
      this.saving = false;
    }
  }

  // Reset chỉ reset form (chưa gọi API)
  resetToDefault() {
    this.model = {
      Form_of_address_AI: 'Tôi',
      Default_form_of_address_Cus: 'Quý khách',
      Confidence: 0.7,
      Link_tham_khao: [],
      updatedAt: new Date().toISOString(),
    };
    this.confidenceInput = '0.7';
    this.toast.info('Đã reset về mặc định (chưa lưu).', 'Reset');
  }

  addLink() {
    const link = String(this.newLink || '').trim();
    if (!link) return;

    if (!this.isValidUrl(link)) {
      this.toast.warning('Link không hợp lệ. Nhập dạng https://...', 'Check link');
      return;
    }

    const existed = (this.model.Link_tham_khao || []).some((x) => x === link);
    if (existed) {
      this.toast.info('Link này đã có rồi.', 'Info');
      this.newLink = '';
      return;
    }

    this.model.Link_tham_khao = [...(this.model.Link_tham_khao || []), link];
    this.newLink = '';
  }

  removeLink(i: number) {
    const arr = [...(this.model.Link_tham_khao || [])];
    arr.splice(i, 1);
    this.model.Link_tham_khao = arr;
  }

  // ===== validate =====
  private validate(): string | null {
    if (!this.model.Form_of_address_AI?.trim()) return 'Form_of_address_AI không được rỗng.';
    if (!this.model.Default_form_of_address_Cus?.trim()) return 'Default_form_of_address_Cus không được rỗng.';

    const conf = this.parseConfidence(this.confidenceInput);
    if (!Number.isFinite(conf)) return 'Confidence phải là số (vd: 0.6).';
    if (conf < 0 || conf > 1) return 'Confidence phải nằm trong 0 → 1.';

    const links = (this.model.Link_tham_khao || []).filter(Boolean);
    const bad = links.find((x) => !this.isValidUrl(String(x)));
    if (bad) return `Link_tham_khao có link không hợp lệ: ${bad}`;

    // BE yêu cầu >=1 link (Required + MinLength(1))
    if (!links.length) return 'Cần ít nhất 1 link tham khảo.';

    return null;
  }

  // ===== small utils =====
  private parseConfidence(s: string): number {
    const normalized = String(s ?? '').trim().replace(',', '.');
    return Number(normalized);
  }

  private clamp01(n: number): number {
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(1, n));
  }

  private isValidUrl(u: string): boolean {
    try {
      const url = new URL(u);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }
}
