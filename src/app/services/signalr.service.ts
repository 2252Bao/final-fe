import { Injectable } from '@angular/core';
import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
  HttpTransportType,
} from '@microsoft/signalr';

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private hubUrl = 'https://localhost:7160/chatHub'; // để https, signalr tự đổi sang wss
  private connection!: HubConnection;

  private startPromise: Promise<void> | null = null;

  constructor() {
    this.buildConnection();
  }

  private buildConnection(): void {
    this.connection = new HubConnectionBuilder()
      .withUrl(this.hubUrl, {
  transport: HttpTransportType.LongPolling,
  withCredentials: true,
})
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .configureLogging(LogLevel.Information)
      .build();

    this.connection.onreconnecting((err) => {
      console.warn('SignalR reconnecting...', err?.message ?? err);
    });

    this.connection.onreconnected((connectionId) => {
      console.log('SignalR reconnected:', connectionId);
    });

    this.connection.onclose((err) => {
      console.warn('SignalR closed:', err?.message ?? err);
      // reset để lần sau start lại
      this.startPromise = null;
    });
  }

  private sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
  }

  /** Start 1 lần duy nhất + retry */
  async start(): Promise<void> {
    if (!this.connection) this.buildConnection();

    if ((this.connection.state as HubConnectionState) === HubConnectionState.Connected) return;

    if (this.startPromise) return this.startPromise;

    this.startPromise = (async () => {
      // retry 3 lần
      for (let i = 0; i < 3; i++) {
        try {
          const st = this.connection.state as HubConnectionState;
          if (st === HubConnectionState.Disconnected) {
            await this.connection.start();
            console.log('✅ SignalR connected:', this.connection.connectionId);
          }
          return;
        } catch (e) {
          console.error(`❌ SignalR start failed (try ${i + 1}/3):`, e);

          // rebuild connection rồi thử lại (hay cứu được lỗi OPEN state)
          this.startPromise = null;
          try {
            this.buildConnection();
          } catch {}

          await this.sleep(800 * (i + 1));
        }
      }

      throw new Error('SignalR start failed after retries');
    })();

    return this.startPromise;
  }

  private async ensureConnected(): Promise<void> {
    const st0 = this.connection.state as HubConnectionState;
    if (st0 === HubConnectionState.Connected) return;

    await this.start();

    const st = this.connection.state as HubConnectionState;
    if (st !== HubConnectionState.Connected) {
      throw new Error(`SignalR not connected. State=${HubConnectionState[st]}`);
    }
  }

  /** invoke an toàn, nếu OPEN state thì rebuild + retry 1 lần */
  private async invokeSafe(method: string, ...args: any[]): Promise<any> {
    await this.ensureConnected();

    try {
      return await this.connection.invoke(method, ...args);
    } catch (e: any) {
      const msg = (e?.message ?? '').toLowerCase();
      console.error(`❌ invoke ${method} failed:`, e);

      // gặp OPEN state -> rebuild & retry
      if (msg.includes('websocket') || msg.includes('open state')) {
        this.startPromise = null;
        this.buildConnection();
        await this.start();
        return await this.connection.invoke(method, ...args);
      }

      throw e;
    }
  }

  // =============================
  // HUB METHODS
  // =============================
  joinEmployeeGroup(employeeCode: string): Promise<any> {
    return this.invokeSafe('JoinEmployeeGroup', employeeCode);
  }

  joinChatBox(chatBoxCode: string, userCode: string): Promise<any> {
    return this.invokeSafe('JoinChatBox', chatBoxCode, userCode);
  }

  takeChatBox(chatBoxCode: string, employeeCode: string): Promise<any> {
    return this.invokeSafe('TakeChatBox', chatBoxCode, employeeCode);
  }

  // =============================
  // EVENTS
  // =============================
  onNewSupportRequest(handler: (payload: any) => void): void {
    this.connection.on('NewSupportRequest', handler);
  }
  offNewSupportRequest(handler: (payload: any) => void): void {
    this.connection.off('NewSupportRequest', handler);
  }

  onChatBoxTaken(handler: (payload: any) => void): void {
    this.connection.on('ChatBoxTaken', handler);
  }
  offChatBoxTaken(handler: (payload: any) => void): void {
    this.connection.off('ChatBoxTaken', handler);
  }

  onReceiveMessage(handler: (payload: any) => void): void {
    this.connection.on('ReceiveMessage', handler);
  }
  offReceiveMessage(handler: (payload: any) => void): void {
    this.connection.off('ReceiveMessage', handler);
  }

  onStatusChanged(handler: (payload: any) => void): void {
    this.connection.on('StatusChanged', handler);
  }
  offStatusChanged(handler: (payload: any) => void): void {
    this.connection.off('StatusChanged', handler);
  }

  getState(): string {
    return HubConnectionState[this.connection.state as HubConnectionState];
  }
}
