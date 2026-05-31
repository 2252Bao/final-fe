import { Component, ViewChild, ElementRef } from '@angular/core';
import { ChatService } from './chat.service';

@Component({
  selector: 'ngx-chat',
  templateUrl: 'chat.component.html',
  styleUrls: ['chat.component.scss'],
  providers: [ChatService],
})
export class ChatComponent {

  messages: any[] = [];
  loadingSendImage = false;

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  constructor(protected chatService: ChatService) {
    this.messages = this.chatService.loadMessages();
  }

  sendMessage(event: any) {
    const files = !event.files ? [] : event.files.map((file) => ({
      url: file.src,
      type: file.type,
      icon: 'nb-compose',
    }));

    let messageType = 'text';
    if (files.length) {
      const isImage = files.every(file => file.type.startsWith('image/'));
      messageType = isImage ? 'pic' : 'file';
    }

    this.messages.push({
      text: event.message,
      date: new Date(),
      reply: true,
      type: messageType,
      files: files,
      user: {
        name: 'John Doe',
        avatar: 'https://i.gifer.com/no.gif',
      },
    });

    const botReply = this.chatService.reply(event.message);
    if (botReply) {
      setTimeout(() => { this.messages.push(botReply); }, 500);
    }
  }

  openFileSelector() {
    this.fileInputRef.nativeElement.click();
  }

  onImageSelected(event: any) {
    const files = Array.from(event.target.files) as File[];

    if (files.length > 0) {
      this.loadingSendImage = true; // Start spinner

      const imageFiles = files.map(file => ({
        url: URL.createObjectURL(file),
        type: file.type,
        icon: 'nb-compose',
      }));

      setTimeout(() => {
        this.messages.push({
          text: 'Ảnh mới',
          date: new Date(),
          reply: true,
          type: 'pic',
          files: imageFiles,
          user: {
            name: 'John Doe',
            avatar: 'https://i.gifer.com/no.gif',
          },
        });

        this.loadingSendImage = false; // Stop spinner
        this.fileInputRef.nativeElement.value = ''; // Reset input
      }, 1000); // giả lập loading 1s cho mượt
    }
  }
}
