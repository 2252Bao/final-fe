import { Component, OnDestroy, OnInit, ViewChild, ElementRef } from '@angular/core';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { PhotelApiService } from '../../services/photels-api.service';
import { AuthAdminService } from '../login-admin/auth-admin.service';
import { SignalRService } from '../../services/signalr.service';

type ChatBoxStatus = 'AI' | 'WAITING_HUMAN' | 'HANDLING';
type SenderRole = 'CUSTOMER' | 'AI' | 'EMPLOYEE' | 'UNKNOWN';

type NebularMsg = {
  id?: string;
  pendingKey?: string;

  text: string;
  reply: boolean;
  sender: string;
  date: Date;
  type: 'text' | 'file';
  files?: { url: string; type: string; name: string }[];
  confidence?: number;
  role?: SenderRole;
};

type UploadImageRes = {
  imageCode?: string;
  ownerCode?: string;
  imageUrl?: string;
  publicId?: string;
};

type CustomerSendMessageRequest = {
  senderCode: string;
  messageText: string;
  messageType?: string; // "TEXT" | "IMAGE"
  imageUrl?: string | null;
};

@Component({
  selector: 'ngx-chat-ui',
  templateUrl: './chat-ui.component.html',
  styleUrls: ['./chat-ui.component.scss'],
})
export class ChatUiComponent implements OnInit, OnDestroy {
  customerCode = '';

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  chatBox = {
    ChatBoxCode: '',
    CustomerCode: '',
    EmployeeCode: '',
    Status: 'AI' as ChatBoxStatus,
    DateCreate: '',
    DateModify: '',
  };

  messages: NebularMsg[] = [];
  isTyping = false;
  draft = '';

  private receivedIds = new Set<string>();

  constructor(
    private photelApi: PhotelApiService,
    private auth: AuthAdminService,
    private signalR: SignalRService,
  ) {}

  // =========================
  // URL + MIME helpers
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
    return [
      {
        url,
        type: this.guessImageMime(url),
        name: String(fileName ?? 'image'),
      },
    ];
  }

  // =========================
  // SignalR handlers
  // =========================
  private onReceiveMessage = (m: any) => {
    try {
      const cb = String(m?.chatBoxCode || '').trim();
      if (cb && this.chatBox.ChatBoxCode && cb !== this.chatBox.ChatBoxCode) return;

      const messageId = String(m?.messageId || '').trim();
      if (messageId) {
        if (this.receivedIds.has(messageId)) return;
        this.receivedIds.add(messageId);
      }

      const roleRaw = String(m?.senderRole || '').toUpperCase();
      const role: SenderRole =
        roleRaw === 'CUSTOMER'
          ? 'CUSTOMER'
          : roleRaw === 'AI'
          ? 'AI'
          : roleRaw === 'EMPLOYEE'
          ? 'EMPLOYEE'
          : 'UNKNOWN';

      const msgType = String(m?.messageType || '').toUpperCase(); // TEXT | IMAGE
      const isImage = msgType === 'IMAGE';

      const files = isImage ? this.buildFilesFromUrl(m?.imageUrl ?? m?.fileUrl, m?.fileName) : undefined;

      // remove optimistic nếu đúng tin của chính customer
      if (role === 'CUSTOMER' && String(m?.senderCode || '') === String(this.customerCode)) {
        const pendingKey = this.buildPendingKey(
          isImage ? 'IMAGE' : 'TEXT',
          // nếu là ảnh thì pendingKey dùng '(image)' để match cho chắc
          isImage ? '(image)' : (m?.messageText ?? ''),
          isImage ? this.safeUrl(m?.imageUrl ?? '') : null,
        );
        this.removeOptimisticByKey(pendingKey);
      }

      const sender =
        role === 'EMPLOYEE'
          ? (m?.senderName && String(m.senderName).trim() ? `${String(m.senderName).trim()} (Nhân viên)` : 'Nhân viên')
          : role === 'AI'
          ? 'AI'
          : 'Bạn';

      const newMsg: NebularMsg = {
        id: messageId || undefined,

        // ✅ CHỈ HIỆN ẢNH: ảnh thì text rỗng
        text: isImage ? '' : (m?.messageText ?? ''),

        reply: role === 'CUSTOMER',
        sender,
        date: new Date(m?.sentAt ?? m?.dateCreate ?? new Date()),
        type: isImage ? 'file' : 'text',
        files,
        confidence: m?.confidence ?? undefined,
        role,
      };

      this.messages = [...this.messages, newMsg];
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
      const emp = String(p?.employeeCode ?? p?.EmployeeCode ?? '').trim();
      if (emp) this.chatBox.EmployeeCode = emp;
    } catch {}
  };

  async ngOnInit(): Promise<void> {
    this.auth.logDecodedToken();
    const decoded = this.auth.decodeToken();
    this.customerCode = decoded?.customerCode ?? '';

    if (!this.customerCode) {
      console.warn('Không có customerCode trong token -> không load lịch sử chat');
      this.messages = [];
      return;
    }

    this.chatBox.ChatBoxCode = this.customerCode;
    this.chatBox.CustomerCode = this.customerCode;

    await this.loadHistory(1, 50);
    await this.initSignalR();
  }

  ngOnDestroy(): void {
    try {
      this.signalR.offReceiveMessage(this.onReceiveMessage);
      this.signalR.offStatusChanged(this.onStatusChanged);
    } catch (e) {
      console.warn('ChatUi cleanup warn:', e);
    }
  }

  private async initSignalR(): Promise<void> {
    try {
      await this.signalR.start();

      this.signalR.onReceiveMessage(this.onReceiveMessage);
      this.signalR.onStatusChanged(this.onStatusChanged);

      await this.signalR.joinChatBox(this.chatBox.ChatBoxCode, this.customerCode);
      console.log('✅ SignalR joined chatbox:', this.chatBox.ChatBoxCode);
    } catch (e) {
      console.error('SignalR init error:', e);
    }
  }

  // ======================
  // LOAD CHAT HISTORY
  // ======================
  async loadHistory(page = 1, pageSize = 50): Promise<void> {
    if (!this.customerCode) {
      this.messages = [];
      return;
    }

    try {
      const res: any = await this.photelApi
        .getChatHistory(this.customerCode, page, pageSize)
        .pipe(
          catchError((err) => {
            console.warn('getChatHistory error:', err);
            return of(null);
          }),
        )
        .toPromise();

      if (!res || res.success !== true || !res.data) {
        this.messages = [];
        this.receivedIds.clear();
        return;
      }

      const box = res.data.chatBox;
      if (box) {
        this.chatBox.ChatBoxCode = box.chatBoxCode ?? this.customerCode;
        this.chatBox.CustomerCode = box.customerCode ?? this.customerCode;
        this.chatBox.EmployeeCode = box.employeeCode ?? '';
        this.chatBox.Status = (box.status ?? 'AI') as ChatBoxStatus;
        this.chatBox.DateCreate = box.dateCreate ?? '';
        this.chatBox.DateModify = box.dateModify ?? '';
      }

      this.receivedIds.clear();

      const mapped: NebularMsg[] = (res.data.messages ?? []).map((m: any) => {
        const roleRaw = String(m.senderRole || '').toUpperCase();
        const role: SenderRole =
          roleRaw === 'CUSTOMER'
            ? 'CUSTOMER'
            : roleRaw === 'AI'
            ? 'AI'
            : roleRaw === 'EMPLOYEE'
            ? 'EMPLOYEE'
            : 'UNKNOWN';

        const msgType = String(m.messageType || '').toUpperCase();
        const isImage = msgType === 'IMAGE';

        const id = String(m.messageId || '').trim();
        if (id) this.receivedIds.add(id);

        const files = isImage ? this.buildFilesFromUrl(m.imageUrl ?? m.fileUrl, m.fileName) : undefined;

        return {
          id: id || undefined,

          // ✅ CHỈ HIỆN ẢNH
          text: isImage ? '' : (m.messageText ?? ''),

          reply: role === 'CUSTOMER',
          sender:
            role === 'EMPLOYEE'
              ? (m.senderName && String(m.senderName).trim() ? `${String(m.senderName).trim()} (Nhân viên)` : 'Nhân viên')
              : role === 'AI'
              ? 'AI'
              : 'Bạn',
          date: m.sentAt ? new Date(m.sentAt) : new Date(),
          type: isImage ? 'file' : 'text',
          files,
          confidence: m.confidence ?? undefined,
          role,
        };
      });

      this.messages = mapped;
    } catch (e) {
      console.error('loadHistory exception:', e);
      this.messages = [];
      this.receivedIds.clear();
    }
  }

  // ======================
  // Optimistic helpers
  // ======================
  private buildPendingKey(type: 'TEXT' | 'IMAGE', text: string, imageUrl?: string | null): string {
    const t = (text ?? '').trim();
    const img = this.safeUrl(imageUrl ?? '');
    return `${type}::${t}::${img}::${this.customerCode}`;
  }

  private removeOptimisticByKey(pendingKey: string): void {
    const idx = this.messages.findIndex((x) => x.pendingKey === pendingKey);
    if (idx >= 0) {
      const clone = [...this.messages];
      clone.splice(idx, 1);
      this.messages = clone;
    }
  }

  // ====== Upload button ======
  triggerUpload(): void {
    if (this.isTyping) return;
    this.fileInput?.nativeElement?.click();
  }

  async onFilePicked(event: any): Promise<void> {
    const file: File | undefined = event?.target?.files?.[0];
    if (!file) return;

    event.target.value = '';

    // ✅ caption vẫn cho nhập để gửi BE nếu muốn, nhưng UI sẽ không hiển thị
    const caption = (this.draft || '').trim();
    this.draft = '';

    const localUrl = URL.createObjectURL(file);

    // ✅ optimistic key dùng '(image)' cho chắc
    const pendingKeyTemp = this.buildPendingKey('IMAGE', '(image)', '');

    const tempMsg: NebularMsg = {
      pendingKey: pendingKeyTemp,

      // ✅ CHỈ HIỆN ẢNH
      text: '',

      reply: true,
      sender: 'Bạn',
      date: new Date(),
      type: 'file',
      files: [{ url: localUrl, type: file.type || 'image/png', name: file.name }],
      role: 'CUSTOMER',
    };

    this.messages = [...this.messages, tempMsg];

    await this.uploadAndSendImage(file, caption, pendingKeyTemp);
  }

  private async uploadAndSendImage(file: File, caption: string, pendingKeyTemp: string): Promise<void> {
    try {
      this.isTyping = true;

      const uploadRes: UploadImageRes = await this.photelApi.uploadImage(file, this.customerCode).toPromise();
      const cloudUrlRaw = uploadRes?.imageUrl;
      const cloudUrl = this.safeUrl(cloudUrlRaw);
      if (!cloudUrl) throw new Error('Upload success nhưng không có imageUrl');

      // ✅ pendingKey real dùng '(image)' để match SignalR dễ nhất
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

      // ✅ BE vẫn có thể lưu caption hoặc (image).
      // Nếu bạn muốn BE luôn lưu "(image)" để đồng bộ tuyệt đối thì dùng '(image)'.
      const req: CustomerSendMessageRequest = {
        senderCode: this.customerCode,
        messageText: caption ? caption : '(image)',
        messageType: 'IMAGE',
        imageUrl: cloudUrlRaw,
      };

      const sendRes: any = await this.photelApi.sendCustomerMessage(req).toPromise();
      if (sendRes == null) throw new Error('Send image failed');

      this.chatBox.DateModify = new Date().toISOString();
    } catch (err) {
      console.error('uploadAndSendImage error:', err);

      this.messages = [
        ...this.messages,
        {
          text: 'Upload/Gửi ảnh lỗi 😵 bạn thử lại nha',
          reply: false,
          sender: 'AI',
          date: new Date(),
          type: 'text',
          confidence: 0,
          role: 'AI',
        },
      ];
    } finally {
      this.isTyping = false;
    }
  }

  async sendText(): Promise<void> {
    const text = (this.draft || '').trim();
    if (!text || this.isTyping) return;
    if (!this.customerCode) return;

    this.draft = '';
    this.isTyping = true;

    const pendingKey = this.buildPendingKey('TEXT', text, null);

    this.messages = [
      ...this.messages,
      {
        pendingKey,
        text,
        reply: true,
        sender: 'Bạn',
        date: new Date(),
        type: 'text',
        role: 'CUSTOMER',
      },
    ];

    const req: CustomerSendMessageRequest = {
      senderCode: this.customerCode,
      messageText: text,
      messageType: 'TEXT',
      imageUrl: null,
    };

    try {
      const sendRes: any = await this.photelApi.sendCustomerMessage(req).toPromise();
      if (sendRes == null) throw new Error('sendText failed');
      this.chatBox.DateModify = new Date().toISOString();
    } catch (err) {
      console.error('sendText error:', err);

      this.messages = [
        ...this.messages,
        {
          text: 'Gửi tin nhắn lỗi 😵 bạn thử lại nha',
          reply: false,
          sender: 'AI',
          date: new Date(),
          type: 'text',
          confidence: 0,
          role: 'AI',
        },
      ];
    } finally {
      this.isTyping = false;
    }
  }

  msgClass(m: NebularMsg): string {
    if (m.role === 'CUSTOMER') return 'msg-customer';
    if (m.role === 'AI') return 'msg-ai';
    if (m.role === 'EMPLOYEE') return 'msg-employee';
    return 'msg-unknown';
  }

  get statusLabel(): string {
    if (this.chatBox.Status === 'AI') return 'AI đang trả lời';
    if (this.chatBox.Status === 'WAITING_HUMAN') return 'Đang chờ nhân viên';
    return 'Nhân viên đang xử lý';
  }

  get statusClass(): string {
    if (this.chatBox.Status === 'AI') return 'st-ai';
    if (this.chatBox.Status === 'WAITING_HUMAN') return 'st-wait';
    return 'st-handling';
  }

  get employeeTitle(): string {
    return this.chatBox.EmployeeCode ? `Nhân viên: ${this.chatBox.EmployeeCode}` : 'Nhân viên: (chưa gán)';
  }
  
}
