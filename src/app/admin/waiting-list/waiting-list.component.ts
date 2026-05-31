import { Component, OnDestroy, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { NbToastrService } from "@nebular/theme";
import { of } from "rxjs";
import { catchError } from "rxjs/operators";

import { PhotelApiService } from "../../services/photels-api.service";
import { AuthAdminService } from "../login-admin/auth-admin.service";
import { SignalRService } from "../../services/signalr.service";

type ChatBoxStatus = "AI" | "WAITING_HUMAN" | "HANDLING";

type ChatItem = {
  ChatBoxCode: string;
  CustomerCode: string;
  CustomerName: string;
  EmployeeCode?: string;

  Status: ChatBoxStatus;
  DateCreate: string;
  DateModify: string;

  LastMessageText: string;
  LastMessageTime: string;
  UnreadCount: number;
};

@Component({
  selector: "ngx-waiting-list",
  templateUrl: "./waiting-list.component.html",
  styleUrls: ["./waiting-list.component.scss"],
})
export class WaitingListComponent implements OnInit, OnDestroy {
  allItems: ChatItem[] = [];
  waitingItems: ChatItem[] = [];
  handlingItems: ChatItem[] = [];

  allCount = 0;
  waitingCount = 0;
  handlingCount = 0;

  isLoading = false;
  searchCustomerCode = "";

  employeeCode = "";
  employeeName = "";

  private onNewReq = (p: any) => {
    console.log("📩 NewSupportRequest:", p);
    this.loadChatBoxes(this.searchCustomerCode);
  };

  private onTaken = (p: any) => {
    console.log("✅ ChatBoxTaken:", p);
    this.loadChatBoxes(this.searchCustomerCode);
  };

  constructor(
    private toastr: NbToastrService,
    private router: Router,
    private photelApi: PhotelApiService,
    private authAdmin: AuthAdminService,
    private signalR: SignalRService
  ) {}

  async ngOnInit(): Promise<void> {
    this.bindEmployeeFromToken();

    await this.initSignalR();

    await this.loadChatBoxes();
  }

  ngOnDestroy(): void {
    // ✅ chỉ off handler (đừng invoke leave group lúc socket có thể đang reconnect/disconnected)
    try {
      this.signalR.offNewSupportRequest(this.onNewReq);
      this.signalR.offChatBoxTaken(this.onTaken);
    } catch (e) {
      console.warn("SignalR cleanup warn:", e);
    }
  }

  private bindEmployeeFromToken(): void {
    const tokenText = this.authAdmin.getToken();
    console.log("🔑 admin_token (WaitingListComponent):", tokenText);

    if (!tokenText) return;

    try {
      const obj = JSON.parse(tokenText);
      this.employeeCode = obj?.employeeCode ?? "";
      this.employeeName = obj?.employeeName ?? "";
      console.log("✅ employeeCode:", this.employeeCode);
      console.log("✅ employeeName:", this.employeeName);
    } catch (e) {
      console.error("admin_token parse error:", e);
      this.employeeCode = "";
      this.employeeName = "";
    }
  }

  private async initSignalR(): Promise<void> {
    try {
      await this.signalR.start();

      if (this.employeeCode) {
        await this.signalR.joinEmployeeGroup(this.employeeCode);
      }

      this.signalR.onNewSupportRequest(this.onNewReq);
      this.signalR.onChatBoxTaken(this.onTaken);

      console.log("✅ SignalR ready. State=", this.signalR.getState());
    } catch (e) {
      console.error("SignalR init error:", e);
      this.toastr.warning("SignalR realtime chưa chạy (vẫn dùng reload thủ công được)", "SignalR");
    }
  }

  async loadChatBoxes(customerCode?: string): Promise<void> {
    try {
      this.isLoading = true;

      const params =
        customerCode && customerCode.trim()
          ? { customerCode: customerCode.trim() }
          : undefined;

      const res: any[] = await this.photelApi
        .searchChatBox(params)
        .pipe(
          catchError((err) => {
            console.error("searchChatBox error:", err);
            this.toastr.danger("Gọi API searchChatBox lỗi", "Error");
            return of([] as any[]);
          })
        )
        .toPromise();

      const mapped: ChatItem[] = (res ?? []).map((x: any) => ({
        ChatBoxCode: x.chatBoxCode ?? "",
        CustomerCode: x.customerCode ?? "",
        CustomerName: x.customerName ?? "Khách chưa tạo tài khoản",
        EmployeeCode: x.employeeCode ?? "",

        Status: (x.status ?? "AI") as ChatBoxStatus,
        DateCreate: x.dateCreate ?? "",
        DateModify: x.dateModify ?? "",

        LastMessageText: x.lastMessageText ?? "",
        LastMessageTime: x.lastMessageTime ?? (x.dateModify ?? x.dateCreate ?? ""),
        UnreadCount: x.unreadCount ?? 0,
      }));

      this.allItems = mapped;
      this.refreshComputed();
    } catch (e) {
      console.error("loadChatBoxes exception:", e);
      this.toastr.danger("Không tải được danh sách chat", "Error");
      this.allItems = [];
      this.refreshComputed();
    } finally {
      this.isLoading = false;
    }
  }

  async onSearch(): Promise<void> {
    await this.loadChatBoxes(this.searchCustomerCode);
  }

  async onClear(): Promise<void> {
    this.searchCustomerCode = "";
    await this.loadChatBoxes();
  }

  private refreshComputed(): void {
    const sortByTimeDesc = (a: ChatItem, b: ChatItem) =>
      new Date(b.LastMessageTime || 0).getTime() - new Date(a.LastMessageTime || 0).getTime();

    this.allItems = [...this.allItems].sort(sortByTimeDesc);

    this.waitingItems = this.allItems.filter((x) => x.Status === "WAITING_HUMAN");
    this.handlingItems = this.allItems.filter((x) => x.Status === "HANDLING");

    this.allCount = this.allItems.length;
    this.waitingCount = this.waitingItems.length;
    this.handlingCount = this.handlingItems.length;
  }

  onPick(item: ChatItem): void {
    this.router.navigate(["/admin/waiting-list/chat", item.ChatBoxCode]);
  }

  getStatusLabel(st: ChatBoxStatus): string {
    if (st === "WAITING_HUMAN") return "Chờ nhân viên";
    if (st === "HANDLING") return "Đang hỗ trợ";
    return "AI";
  }

  getStatusClass(st: ChatBoxStatus): string {
    if (st === "WAITING_HUMAN") return "st-wait";
    if (st === "HANDLING") return "st-handling";
    return "st-ai";
  }

  displayName(it: ChatItem): string {
    const name = (it.CustomerName || "").trim();
    return name ? name : (it.CustomerCode || "Khách");
  }

  timeText(iso: string): string {
    if (!iso) return "";
    const d = new Date(iso);
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}
