import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WaitingListComponent } from './waiting-list.component';
import { WaitingChatComponent } from './waiting-chat.component';

const routes: Routes = [
  {
    path: '',
    component: WaitingListComponent,
  },
  { path: 'chat/:chatBoxCode', component: WaitingChatComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class WaitingListRoutingModule {}
