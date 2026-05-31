import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import {
  NbCardModule,
  NbButtonModule,
  NbIconModule,
  NbChatModule,
  NbBadgeModule,
} from '@nebular/theme';
import { ChatUiRoutingModule } from './chat-ui-routing.module';
import { ChatUiComponent } from './chat-ui.component';

@NgModule({
  declarations: [ChatUiComponent],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule, // ✅ cần cho call API gửi ảnh

    ChatUiRoutingModule,
    NbCardModule,
    NbButtonModule,
    NbIconModule,
    NbChatModule,
    NbBadgeModule,
  ],
})
export class ChatUiModule {}
