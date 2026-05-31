import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NbToastrService } from '@nebular/theme';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { PhotelApiService, EmployeeSendMessageRequest } from '../../services/photels-api.service';
import { AuthAdminService } from '../login-admin/auth-admin.service';
import { SignalRService } from '../../services/signalr.service';

type ChatBoxStatus = 'AI' | 'WAITING_HUMAN' | 'HANDLING';

type NebularMsg = {
  id?: string;        // MessageId từ BE để dedupe
  pendingKey?: string;// optimistic key để remove khi SignalR trả về

  text: string;
  reply: boolean;     // true = nhân viên bên phải
  sender: string;
  date: Date;
  type: 'text' | 'file';
  files?: { url: string; type: string; name: string }[];
  confidence?: number;
};

type UploadImageRes = {
  imageCode?: string;
  ownerCode?: string;
  imageUrl?: string;
  publicId?: string;
};

@Component({
  selector: 'ngx-waiting-chat',
  templateUrl: './waiting-chat.component.html',
  styleUrls: ['./waiting-chat.component.scss'],
})
export class WaitingChatComponent implements OnInit, OnDestroy {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  employeeCode = 'EMP001';
  employeeName = '';
  customerName = 'Khách';

  chatBoxCode = '';
  chatBox = {
    ChatBoxCode: '',
    CustomerCode: '',
    Status: 'WAITING_HUMAN' as ChatBoxStatus,
    DateCreate: '',
    DateModify: '',
  };

  messages: NebularMsg[] = [];
  draft = '';
  isTyping = false;

  // dedupe theo messageId
  private receivedIds = new Set<string>();

  // =========================
  // URL + MIME helpers (QUAN TRỌNG cho ảnh tên tiếng Việt)
  // =========================
  private safeUrl(raw: any): string {
    const u = String(raw ?? '').trim();
    if (!u) return '';
    return encodeURI(u);
  }

  private guessImageMime(url: string): string {
    const u = (url || '').toLowerCase();
    if (u.endsWith('.png')) return 'image/png';
    if (u.endsWith('.jpg') || u.endsWith('.jpeg')) return 'image/jpeg';
    if (u.endsWith('.gif')) return 'image/gif';
    if (u.endsWith('.webp')) return 'image/webp';
    if (u.endsWith('.bmp')) return 'image/bmp';
    return 'image/png';
  }

  private buildFilesFromUrl(imageUrl: any, fileName?: any) {
    const url = this.safeUrl(imageUrl);
    if (!url) return undefined;
    return [{ url, type: this.guessImageMime(url), name: String(fileName ?? 'image') }];
  }

  // =========================
  // Optimistic helpers (chống duplicate)
  // =========================
  private buildPendingKey(type: 'TEXT' | 'IMAGE', text: string, imageUrl?: string | null): string {
    const t = (text ?? '').trim();
    const img = this.safeUrl(imageUrl ?? '');
    return `${type}::${t}::${img}::${this.employeeCode}::${this.chatBoxCode}`;
  }

  private removeOptimisticByKey(pendingKey: string): void {
    const idx = this.messages.findIndex((m) => m.pendingKey === pendingKey);
    if (idx >= 0) {
      const clone = [...this.messages];
      clone.splice(idx, 1);
      this.messages = clone;
    }
  }

  // =========================
  // SignalR handlers
  // =========================
  private onReceiveMessage = (m: any) => {
    try {
      // chỉ nhận đúng chatbox đang mở
      const cb = String(m?.chatBoxCode || '').trim();
      if (cb && this.chatBoxCode && cb !== this.chatBoxCode) return;

      // dedupe cứng theo messageId
      const messageId = String(m?.messageId || '').trim();
      if (messageId) {
        if (this.receivedIds.has(messageId)) return;
        this.receivedIds.add(messageId);
      }

      const role = String(m?.senderRole || '').toUpperCase(); // CUSTOMER | AI | EMPLOYEE
      const msgTypeStr = String(m?.messageType || '').toUpperCase(); // TEXT | IMAGE
      const isImage = msgTypeStr === 'IMAGE';

      const isEmployee = role === 'EMPLOYEE' || role === 'STAFF';
      const isAI = role === 'AI';

      // ✅ remove optimistic nếu là message do chính employee này gửi
      if (isEmployee && String(m?.senderCode || '') === String(this.employeeCode)) {
        const pendingKey = this.buildPendingKey(
          isImage ? 'IMAGE' : 'TEXT',
          isImage ? '(image)' : (m?.messageText ?? ''),
          isImage ? (m?.imageUrl ?? '') : null,
        );
        this.removeOptimisticByKey(pendingKey);
      }

      const files = isImage ? this.buildFilesFromUrl(m?.imageUrl ?? m?.fileUrl, m?.fileName) : undefined;

      const displayName =
        (m?.senderName && String(m.senderName).trim())
          ? String(m.senderName).trim()
          : isEmployee
            ? `Nhân viên (${m?.senderCode || this.employeeCode})`
            : isAI
              ? 'AI'
              : 'Khách';

      // ✅ ảnh thì không hiện caption
      const newMsg: NebularMsg = {
        id: messageId || undefined,
        text: isImage ? '' : (m?.messageText ?? ''),
        reply: isEmployee,
        sender: displayName,
        date: new Date(m?.sentAt ?? m?.dateCreate ?? new Date()),
        type: isImage ? 'file' : 'text',
        files,
        confidence: m?.confidence ?? undefined,
      };

      this.messages = [...this.messages, newMsg];

      // set customerName nếu là CUSTOMER và chưa có
      if (!isEmployee && !isAI && this.customerName === 'Khách') {
        const guess = (m?.senderName && String(m.senderName).trim()) ? String(m.senderName).trim() : 'Khách';
        this.customerName = guess;
      }
    } catch (e) {
      console.warn('ReceiveMessage parse failed:', e, m);
    }
  };

  private onStatusChanged = (p: any) => {
    try {
      const st = String(p?.status ?? p?.Status ?? '').toUpperCase() as ChatBoxStatus;
      if (st === 'AI' || st === 'WAITING_HUMAN' || st === 'HANDLING') {
        this.chatBox.Status = st;
        this.chatBox.DateModify = new Date().toISOString();
      }
    } catch {}
  };

  private onUserTyping = (_p: any) => {};

  constructor(
    private route: ActivatedRoute,
    private toastr: NbToastrService,
    private photelApi: PhotelApiService,
    private authAdmin: AuthAdminService,
    private signalR: SignalRService,
  ) {}

  async ngOnInit(): Promise<void> {
    // parse token -> employeeCode
    const tokenText = this.authAdmin.getToken();
    if (tokenText) {
      try {
        const tokenObj = JSON.parse(tokenText);
        this.employeeCode = tokenObj?.employeeCode || this.employeeCode;
        this.employeeName = tokenObj?.employeeName || '';
      } catch (e) {
        console.error('❌ Token không phải JSON hợp lệ', e);
      }
    }

    // route param chatBoxCode
    this.chatBoxCode = this.route.snapshot.paramMap.get('chatBoxCode') || '';
    if (!this.chatBoxCode) {
      this.toastr.danger('Thiếu chatBoxCode trên route', 'Chat');
      return;
    }

    await this.loadHistory();
    await this.initSignalR();
  }

  ngOnDestroy(): void {
    try {
      this.signalR.offReceiveMessage(this.onReceiveMessage);
      this.signalR.offStatusChanged(this.onStatusChanged);
      (this.signalR as any).connection?.off?.('UserTyping', this.onUserTyping);
    } catch (e) {
      console.warn('WaitingChatComponent cleanup warn:', e);
    }
  }

  private async initSignalR(): Promise<void> {
    try {
      await this.signalR.start();

      // listen trước rồi join
      this.signalR.onReceiveMessage(this.onReceiveMessage);
      this.signalR.onStatusChanged(this.onStatusChanged);

      await this.signalR.joinChatBox(this.chatBoxCode, this.employeeCode);
      console.log('✅ SignalR joined chatbox:', this.chatBoxCode);
    } catch (e) {
      console.error('SignalR init error:', e);
      this.toastr.warning('Realtime SignalR chưa chạy (vẫn dùng reload được)', 'SignalR');
    }
  }

  // ======================
  // LOAD HISTORY
  // ======================
  async loadHistory(page = 1, pageSize = 50): Promise<void> {
    try {
      this.isTyping = true;

      const res: any = await this.photelApi
        .getChatHistory(this.chatBoxCode, page, pageSize)
        .pipe(
          catchError((err) => {
            console.error('getChatHistory error:', err);
            return of(null);
          }),
        )
        .toPromise();

      if (!res || res.success !== true || !res.data) {
        this.messages = [];
        this.customerName = 'Khách';
        this.receivedIds.clear();
        return;
      }

      const box = res.data.chatBox;
      if (box) {
        this.chatBox.ChatBoxCode = box.chatBoxCode ?? this.chatBoxCode;
        this.chatBox.CustomerCode = box.customerCode ?? '';
        this.chatBox.Status = (box.status ?? 'WAITING_HUMAN') as ChatBoxStatus;
        this.chatBox.DateCreate = box.dateCreate ?? '';
        this.chatBox.DateModify = box.dateModify ?? '';
      } else {
        this.chatBox.ChatBoxCode = this.chatBoxCode;
      }

      // lấy tên khách
      const firstCusMsg = (res.data.messages ?? []).find(
        (m: any) => String(m.senderRole || '').toUpperCase() === 'CUSTOMER',
      );
      this.customerName =
        firstCusMsg?.senderName && String(firstCusMsg.senderName).trim()
          ? String(firstCusMsg.senderName).trim()
          : 'Khách';

      this.receivedIds.clear();

      const mapped: NebularMsg[] = (res.data.messages ?? []).map((m: any) => {
        const role = String(m.senderRole || '').toUpperCase();
        const msgTypeStr = String(m.messageType || '').toUpperCase();
        const isImage = msgTypeStr === 'IMAGE';

        const isEmployee = role === 'EMPLOYEE' || role === 'STAFF';
        const isAI = role === 'AI';

        const files = isImage ? this.buildFilesFromUrl(m.imageUrl ?? m.fileUrl, m.fileName) : undefined;

        const displayName =
          m.senderName && String(m.senderName).trim()
            ? String(m.senderName).trim()
            : isEmployee
              ? `Nhân viên (${m.senderCode || this.employeeCode})`
              : isAI
                ? 'AI'
                : 'Khách';

        const id = String(m.messageId || '').trim();
        if (id) this.receivedIds.add(id);

        return {
          id: id || undefined,

          // ✅ ảnh không hiện caption
          text: isImage ? '' : (m.messageText ?? ''),

          reply: isEmployee,
          sender: displayName,
          date: new Date(m.sentAt ?? m.dateCreate ?? new Date()),
          type: isImage ? 'file' : 'text',
          files,
          confidence: m.confidence ?? undefined,
        };
      });

      this.messages = mapped;
    } catch (e) {
      console.error('loadHistory exception:', e);
      this.messages = [];
      this.customerName = 'Khách';
      this.receivedIds.clear();
      this.toastr.danger('Lấy lịch sử chat lỗi', 'Chat');
    } finally {
      this.isTyping = false;
    }
  }

  // =========================
  // Upload
  // =========================
  triggerUpload() {
    if (this.isTyping) return;
    this.fileInput?.nativeElement?.click();
  }

  async onFilePicked(event: any) {
    const file: File | undefined = event?.target?.files?.[0];
    if (!file) return;

    event.target.value = '';

    const caption = (this.draft || '').trim();
    this.draft = '';

    const localUrl = URL.createObjectURL(file);

    // optimistic image: pendingKey tạm
    const pendingKeyTemp = this.buildPendingKey('IMAGE', '(image)', '');

    const tempMsg: NebularMsg = {
      pendingKey: pendingKeyTemp,

      // ✅ chỉ hiện ảnh
      text: '',

      reply: true,
      sender: `Nhân viên (${this.employeeCode})`,
      date: new Date(),
      type: 'file',
      files: [{ url: localUrl, type: file.type || 'image/png', name: file.name }],
    };

    this.messages = [...this.messages, tempMsg];

    await this.uploadAndSendImage(file, caption, pendingKeyTemp);
  }

  private async uploadAndSendImage(file: File, caption: string, pendingKeyTemp: string) {
    try {
      this.isTyping = true;

      const uploadRes: UploadImageRes = await this.photelApi
        .uploadImage(file, this.employeeCode)
        .pipe(
          catchError((err) => {
            console.error('uploadImage error:', err);
            return of(null);
          }),
        )
        .toPromise();

      const cloudUrlRaw = uploadRes?.imageUrl;
      const cloudUrl = this.safeUrl(cloudUrlRaw);
      if (!cloudUrl) throw new Error('Upload ok nhưng không có imageUrl');

      const realPendingKey = this.buildPendingKey('IMAGE', '(image)', cloudUrl);

      const idx = this.messages.findIndex((x) => x.pendingKey === pendingKeyTemp);
      if (idx >= 0) {
        const clone = [...this.messages];
        const old = clone[idx];
        clone[idx] = {
          ...old,
          pendingKey: realPendingKey,
          files: [{ url: cloudUrl, type: file.type || this.guessImageMime(cloudUrl), name: file.name }],
        };
        this.messages = clone;
      }

      const req: EmployeeSendMessageRequest = {
        employeeCode: this.employeeCode,
        chatBoxCode: this.chatBoxCode,

        // BE có thể lưu caption, UI vẫn không hiện (vì map ảnh => text = '')
        messageText: caption ? caption : '(image)',

        messageType: 'IMAGE',
        imageUrl: cloudUrlRaw,
      };

      const sendRes: any = await this.photelApi
        .sendEmployeeMessage(req)
        .pipe(
          catchError((err) => {
            console.error('sendEmployeeMessage (IMAGE) error:', err);
            return of(null);
          }),
        )
        .toPromise();

      if (!sendRes || sendRes.success !== true) throw new Error('Gửi ảnh thất bại');

      this.chatBox.Status = 'HANDLING';
      this.chatBox.DateModify = new Date().toISOString();
    } catch (e) {
      console.error(e);
      this.toastr.danger('Upload/Gửi ảnh lỗi 😵', 'Chat');

      this.messages = [
        ...this.messages,
        { text: 'Upload/Gửi ảnh lỗi 😵 bạn thử lại nha', reply: false, sender: 'AI', date: new Date(), type: 'text', confidence: 0 },
      ];
    } finally {
      this.isTyping = false;
    }
  }

  // =========================
  // Send text
  // =========================
  async sendText() {
    const text = (this.draft || '').trim();
    if (!text || this.isTyping) return;

    this.draft = '';
    this.isTyping = true;

    const pendingKey = this.buildPendingKey('TEXT', text, null);

    this.messages = [
      ...this.messages,
      { pendingKey, text, reply: true, sender: `Nhân viên (${this.employeeCode})`, date: new Date(), type: 'text' },
    ];

    const req: EmployeeSendMessageRequest = {
      employeeCode: this.employeeCode,
      chatBoxCode: this.chatBoxCode,
      messageText: text,
      messageType: 'TEXT',
      imageUrl: null,
    };

    try {
      const sendRes: any = await this.photelApi
        .sendEmployeeMessage(req)
        .pipe(
          catchError((err) => {
            console.error('sendEmployeeMessage error:', err);
            return of(null);
          }),
        )
        .toPromise();

      if (!sendRes || sendRes.success !== true) throw new Error('Gửi tin nhắn thất bại');

      this.chatBox.Status = 'HANDLING';
      this.chatBox.DateModify = new Date().toISOString();
    } catch (err) {
      console.error(err);
      this.toastr.danger('Gửi tin nhắn lỗi 😵', 'Chat');

      this.messages = [
        ...this.messages,
        { text: 'Gửi tin nhắn lỗi 😵 bạn thử lại nha', reply: false, sender: 'AI', date: new Date(), type: 'text', confidence: 0 },
      ];
    } finally {
      this.isTyping = false;
    }
  }

  // =========================
  // Complete support
  // =========================
  async completeSupport(): Promise<void> {
    if (!this.chatBoxCode || this.isTyping) return;

    try {
      this.isTyping = true;

      const res: any = await this.photelApi
        .completeSupport(this.chatBoxCode)
        .pipe(
          catchError((err) => {
            console.error('completeSupport error:', err);
            return of(null);
          }),
        )
        .toPromise();

      if (!res || res.success !== true) throw new Error('completeSupport thất bại');

      this.toastr.success('Đã hoàn tất hỗ trợ ✅', 'Chat');
      this.chatBox.DateModify = new Date().toISOString();
    } catch (e) {
      console.error(e);
      this.toastr.danger('Hoàn tất hỗ trợ lỗi 😵', 'Chat');
    } finally {
      this.isTyping = false;
    }
  }

  get statusLabel(): string {
    if (this.chatBox.Status === 'AI') return 'AI đang trực';
    if (this.chatBox.Status === 'WAITING_HUMAN') return 'Chờ nhân viên';
    return 'Nhân viên đang xử lý';
  }

  get statusClass(): string {
    if (this.chatBox.Status === 'AI') return 'st-ai';
    if (this.chatBox.Status === 'WAITING_HUMAN') return 'st-wait';
    return 'st-handling';
  }
}
