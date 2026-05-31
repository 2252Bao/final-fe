import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NbCardModule, NbButtonModule, NbChatModule, NbBadgeModule, NbIconModule, NbTabsetModule } from '@nebular/theme';
import { WaitingListRoutingModule } from './waiting-list-routing.module';

import { WaitingListComponent } from './waiting-list.component';
import { WaitingChatComponent } from './waiting-chat.component';


@NgModule({
  declarations: [WaitingListComponent, WaitingChatComponent],
  imports: [
    CommonModule,
    FormsModule,
    WaitingListRoutingModule,

    NbCardModule,
    NbButtonModule,
    NbChatModule,
    NbBadgeModule,
    NbIconModule,
    NbTabsetModule,
  ],
})
export class WaitingListModule {}
