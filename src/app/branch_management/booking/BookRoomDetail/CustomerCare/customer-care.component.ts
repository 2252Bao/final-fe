import { Component, ViewChild, ElementRef } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { ChatService } from '../../../../components/extra-components/chat/chat.service';

@Component({
  selector: 'ngx-customer-care',
  templateUrl: './customer-care.component.html',
  styleUrls: ['./customer-care.component.scss'],
  providers: [ChatService],
})
export class CustomerCareComponent {
  requestSource: LocalDataSource = new LocalDataSource();
  messages: any[] = [];
  newMessage: string = '';

  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  // Danh sách trạng thái mẫu
  statusOptions = [
    { value: 'Đang xử lý', title: 'Đang xử lý' },
    { value: 'Hoàn tất', title: 'Hoàn tất' },
    { value: 'Đã huỷ', title: 'Đã huỷ' },
  ];

  requestSettings = {
    actions: {
      add: true,
      edit: true,
      delete: true,
    },
    add: {
      addButtonContent: '<i class="nb-plus"></i>',
      createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    edit: {
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    delete: {
      deleteButtonContent: '<i class="nb-trash"></i>',
      confirmDelete: true,
    },
    columns: {
      id: {
        title: 'ID',
        type: 'number',
        editable: false,   // Không cho sửa ID
        addable: false,    // Không hiển thị khi add
      },
      requestName: {
        title: 'Tên yêu cầu',
        type: 'string',
      },
      status: {
        title: 'Trạng thái',
        type: 'html',
        editor: {
          type: 'list',
          config: {
            list: [
              { value: 'Đang xử lý', title: 'Đang xử lý' },
              { value: 'Hoàn tất', title: 'Hoàn tất' },
              { value: 'Đã huỷ', title: 'Đã huỷ' },
            ],
          },
        },
      },
      requestDate: {
        title: 'Thời gian yêu cầu',
        type: 'datetime',
        editable: false,   // Không cho sửa ngày tạo
        addable: false,
      },
    },
  };

  constructor(protected chatService: ChatService) {
    this.messages = this.chatService.loadMessages();
    this.loadMockRequests();
  }

  loadMockRequests() {
    this.requestSource.load([
      { id: 1, requestName: 'Yêu cầu thêm chăn', status: 'Đang xử lý', requestDate: new Date() },
      { id: 2, requestName: 'Yêu cầu thay ga giường', status: 'Hoàn tất', requestDate: new Date() },
    ]);
  }

  onCreateConfirm(event: any) {
    const newData = event.newData;

    // Auto generate ID mới
    const newId = Math.floor(Math.random() * 1000000);

    event.confirm.resolve({
      ...newData,
      id: newId,
      requestDate: new Date(),
    });
  }

  sendTextMessage() {
    if (!this.newMessage.trim()) return;

    this.messages.push({
      text: this.newMessage,
      date: new Date(),
      reply: true,
      type: 'text',
      files: [],
      user: {
        name: 'John Doe',
        avatar: 'https://i.gifer.com/no.gif',
      },
    });

    const botReply = this.chatService.reply(this.newMessage);
    if (botReply) {
      setTimeout(() => {
        this.messages.push(botReply);
      }, 500);
    }

    this.newMessage = '';
  }

  openFileSelector() {
    this.fileInputRef.nativeElement.click();
  }

  onImageSelected(event: any) {
    const files = Array.from(event.target.files) as File[];

    if (files.length > 0) {
      const imageFiles = files.map(file => ({
        url: URL.createObjectURL(file),
        type: file.type,
        icon: false,
      }));

      this.messages.push({
        text: '',
        date: new Date(),
        reply: true,
        type: 'file',
        files: imageFiles,
        user: {
          name: 'John Doe',
          avatar: 'https://i.gifer.com/no.gif',
        },
      });

      this.fileInputRef.nativeElement.value = '';
    }
  }
}
