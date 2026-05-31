import { Component, Input, Output, EventEmitter, OnInit, ViewChild, ElementRef } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { ImageViewerDialogComponent } from '../../../common/Image-Viewer-Dialog/image-viewer-dialog.component';
import * as faceapi from 'face-api.js';
import * as Tesseract from 'tesseract.js';
import { PhotelApiService } from '../../../../services/photels-api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-guest-form',
  templateUrl: './guest-form.component.html',
  styleUrls: ['./guest-form.component.scss']
})
export class GuestFormComponent implements OnInit {
  @Input() room: any;
  @Output() guestListChange = new EventEmitter<any[]>();
@Input() bookingId!: string; // hoặc string, tùy kiểu dữ liệu bạn xài
  @ViewChild('videoElement', { static: true }) videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
@Input() booking: any;
  guests: LocalDataSource = new LocalDataSource([]);
  selectedGuest: any = null;

  name = '';
  gender = 'Nam';
  birthday = '';
  nationality = '';
  address = '';
  documentType = '';
  documentNumber = '';

  note = '';
  imageFiles: File[] = [];
  imagePreviews: string[] = [];                   

  showValidation = false;
  isEditing = false;
  editingIndex = -1;

  isRunningOcr = false;
  isSavingFace = false;
  result = '';                        
  capturedFaceImage: string | null = null;
  savedDescriptor: Float32Array | null = null;

  constructor(private dialogService: NbDialogService, private toastrService: NbToastrService,  private apiService: PhotelApiService) {}
get isCheckout(): boolean {
  return this.booking?.bookingStatus?.toLowerCase() === 'đã trả phòng' || this.booking?.bookingStatus?.toLowerCase() === 'checkedout';
}
async ngOnInit() {
  if (this.bookingId) {
    try {
      const guestsFromAPI = await this.apiService.getCheckIns(this.bookingId).toPromise();
      this.guests.load(guestsFromAPI || []);

      // Load ảnh giấy tờ của khách đầu tiên nếu có
      // const firstGuest = guestsFromAPI?.[0];
      // if (firstGuest?.documentNumber) {
      //   const res = await this.apiService.searchImage({ ownerCode: firstGuest.documentNumber }).toPromise();
      //   const data = res?.data || [];
      //   this.imageUrls = data.map((img: any) => img.imageUrl);
      //   this.imagePreviews = [...this.imageUrls];
      // }
    } catch (error) {
      //this.toastrService.danger('Không thể tải danh sách khách từ server!');
    }
  }

  await this.loadModels();
  this.startCamera();
}


  async loadModels() {
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri('/assets/models/tiny_face_detector'),
      faceapi.nets.faceLandmark68Net.loadFromUri('/assets/models/face_landmark_68'),
      faceapi.nets.faceRecognitionNet.loadFromUri('/assets/models/face_recognition'),
    ]);
  }

  startCamera() {
    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
      this.videoRef.nativeElement.srcObject = stream;
    });



  }

createGuestObject(existingId?: string) {
  return {
    checkInId: existingId || this.generateCheckInId(),
    bookingCode: this.bookingId,

    customerCode: 'admin',
    fullName: this.name,
    name: this.name,  // ✅ THÊM dòng này để table hiển thị
    dateOfBirth: this.birthday,

    createUserCode: 'admin',
    modifyUserCode: 'admin',

    gender: this.gender === 'Nam' ? 'M' : this.gender === 'Nữ' ? 'F' : this.gender,
genderDisplay: this.gender,
    nationality: this.nationality,
    address: this.address,
    documentType: this.documentType,
    documentNumber: this.documentNumber,
imageUrls: this.imageUrls,

    note: this.note,
  reason: this.address,   // ✅ THÊM DÒNG NÀY
    documentImageUrl: this.imageFiles?.[0]?.name ?? null,
    faceImageUrl: this.capturedFaceImage ?? null,

    updatedCheckIn: true
  };
}




  onAddGuest() {
    console.log("ĐỊT MẸ")
    this.showValidation = true;
    if (!this.name || !this.birthday || !this.nationality || !this.address || !this.documentType || !this.documentNumber) return;

    this.guests.getAll().then((list: any[]) => {
      const isDuplicate = list.some(g => g.documentNumber === this.documentNumber);
      if (isDuplicate) {
        alert('Căn cước công dân đã tồn tại!');
        return;
      }

      const guest = {
  ...this.createGuestObject(),
  isNew: true, // 👈 flag quan trọng
};
console.log("MEMEME",guest)
      list.push(guest);
      this.guests.load(list);
      this.guestListChange.emit(list);
      this.resetForm();
      this.showValidation = false;
    });
  }

onUpdateGuest() {
  if (this.editingIndex === -1) return;

  this.guests.getAll().then((list: any[]) => {
    const oldGuest = list[this.editingIndex];

    const updatedGuest = {
      ...oldGuest, // giữ lại các field cũ
      ...this.createGuestObject(oldGuest.checkInId), // ghi đè field mới
      isNew: oldGuest.isNew ?? false, // giữ trạng thái isNew
    };

    list[this.editingIndex] = updatedGuest;
    this.guests.load(list);
    this.guestListChange.emit(list);
    this.resetForm();
    this.isEditing = false;
    this.editingIndex = -1;
  });
}


  async saveGuestsToAPI() {
const allGuests = await this.guests.getAll();

const guestsToAdd = allGuests.filter(g => g.isNew);
const guestsToUpdate = allGuests.filter(g => !g.isNew);

 console.log("ADD" , guestsToAdd)
  console.log("Update", guestsToUpdate)
  try {
    for (let guest of guestsToAdd) {
      guest.checkInId = this.generateCheckInId();
      guest.bookingCode = this.bookingId;
      await this.apiService.addCheckIn(guest).toPromise();
    }

    for (let guest of guestsToUpdate) {
      await this.apiService.updateCheckIn(guest.checkInId, guest).toPromise();
    }

    this.toastrService.success('Đã lưu toàn bộ khách!');
    for (let guest of allGuests) {
  guest.isNew = false;
}
this.guests.load(allGuests); // Refresh bảng nếu cần

  } catch (err) {
    this.toastrService.danger('Có lỗi xảy ra khi lưu!');
  }
}
  resetForm() {
    this.name = '';
    this.gender = 'Nam';
    this.birthday = '';
    this.nationality = '';
    this.address = '';
    this.documentType = '';
    this.documentNumber = '';

    this.note = '';
    this.imageFiles = [];
    this.imagePreviews = [];
    this.capturedFaceImage = null;
    this.savedDescriptor = null;
    this.result = '';
    this.showValidation = false;
  }



  openImage(index: number) {
    this.dialogService.open(ImageViewerDialogComponent, {
      context: { images: this.imagePreviews, index },
    });
  }
removeImage(img: string): void {
  if (this.imageUrls.length <= 1) {
    this.toastrService.warning('Phải có ít nhất 1 ảnh giấy tờ!');
    return;
  }

  this.apiService.deleteImageByUrl(img).subscribe({
    next: () => {
      this.imageUrls = this.imageUrls.filter(i => i !== img);
      this.toastrService.success('Xóa ảnh thành công!');
    },
    error: () => {
        this.imageUrls = this.imageUrls.filter(i => i !== img);
     this.toastrService.success('Xóa ảnh thành công!');
    }
  });
}

  async saveMyFace() {
  this.isSavingFace = true;
  this.result = '⏳ Đang nhận diện khuôn mặt...';

  const detection = await faceapi
    .detectSingleFace(this.videoRef.nativeElement, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (detection) {
    this.savedDescriptor = detection.descriptor;

    // Cắt ảnh khuôn mặt
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 200;
    tempCanvas.height = 200;
    const ctx = tempCanvas.getContext('2d');
    ctx?.drawImage(
      this.videoRef.nativeElement,
      detection.detection.box.x,
      detection.detection.box.y,
      detection.detection.box.width,
      detection.detection.box.height,
      0, 0, 200, 200
    );
    this.capturedFaceImage = tempCanvas.toDataURL('image/png');

    // 📌 Gọi API thêm thông tin mặc định
    const defaultInfo = {
      defaultCheckInId: this.generateCheckInId(),
      customerCode: 'admin',
      fullName: this.name || 'Không rõ',
      gender: this.gender === 'Nam' ? 'M' : 'F',
      dateOfBirth: this.birthday ? new Date(this.birthday).toISOString() : '2000-01-01T00:00:00Z',
      nationality: this.nationality || 'Việt Nam',
      documentType: this.documentType || 'CCCD',
      documentNumber: this.documentNumber || '000000000000',
      documentImageUrl: "123",
      faceImageUrl: "123",
      faceDescriptor: Array.from(this.savedDescriptor).join(','),
      note: this.note || '',
      createUserCode: 'admin',
      modifyUserCode: 'admin',
      dateCreate: new Date().toISOString(),
      dateModify: new Date().toISOString()
    };

    try {
      await this.apiService.addDefaultCheckInInfo(defaultInfo).toPromise();
      this.toastrService.success('✅ Đã lưu nhận diện mặc định!');
      this.result = '✅ Đã lưu khuôn mặt và gửi lên hệ thống!';
    } catch (err) {
      this.toastrService.danger('❌ Lỗi khi lưu khuôn mặt!');
      console.error(err);
    }

  } else {
    this.result = '❌ Không phát hiện khuôn mặt!';
    this.toastrService.danger(this.result);
  }

  this.isSavingFace = false;
}

async recognizeMyFace() {
  const detection = await faceapi
    .detectSingleFace(this.videoRef.nativeElement, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    this.result = '❌ Không phát hiện khuôn mặt!';
    this.toastrService.danger(this.result);
    return;
  }

  const currentDescriptor = detection.descriptor;

  try {
    const defaultList = await this.apiService.getAllDefaultCheckInInfos().toPromise();

    let bestMatch: any = null;
    let bestDistance = Number.MAX_VALUE;

    for (let info of defaultList) {
      if (!info.faceDescriptor) continue;
      const savedDescriptorArray = info.faceDescriptor.split(',').map(parseFloat);
      const savedDescriptor = new Float32Array(savedDescriptorArray);
      const dist = faceapi.euclideanDistance(currentDescriptor, savedDescriptor);

      if (dist < bestDistance) {
        bestDistance = dist;
        bestMatch = info;
      }
    }

    if (bestMatch && bestDistance < 0.5) {
      this.result = `🟢 Khuôn mặt khớp! (Khoảng cách: ${bestDistance.toFixed(3)})`;
      this.toastrService.success(this.result);

      // Gán dữ liệu lên form
      this.name = bestMatch.fullName ?? '';
      this.gender = bestMatch.gender === 'M' ? 'Nam' : 'Nữ';
      this.birthday = bestMatch.dateOfBirth?.split('T')[0] ?? '';
      this.nationality = bestMatch.nationality ?? 'Việt Nam';
      this.documentType = bestMatch.documentType ?? 'CCCD';
      this.documentNumber = bestMatch.documentNumber ?? '';
      this.note = bestMatch.note ?? '';
     // this.capturedFaceImage = bestMatch.faceImageUrl ?? '';
    } else {
      this.result = '🔴 Không có khuôn mặt khớp!';
      this.toastrService.warning(this.result);
    }

  } catch (err) {
    console.error(err);
    this.toastrService.danger('❌ Lỗi khi truy vấn danh sách nhận diện!');
  }
}



@ViewChild('ocrFileInput', { static: false }) ocrFileInput!: ElementRef<HTMLInputElement>;
runOcr() {
  if (this.isCheckout) return;
  this.ocrFileInput.nativeElement.click(); // mở file picker
}
async onOcrFilePicked(event: any) {
  const files: File[] = Array.from(event.target.files);
  if (!files || files.length === 0) return;

  this.isRunningOcr = true;

  try {
    for (let file of files) {
      const base64 = await this.readFileAsBase64(file);
      const preprocessed = await this.preprocessImage(base64);
      await this.extractTextFromImage(preprocessed);
    }

    this.toastrService.success('✅ OCR hoàn tất từ ảnh local!');
  } catch (err) {
    console.error(err);
    this.toastrService.danger('❌ Lỗi khi xử lý OCR ảnh!');
  }

  this.isRunningOcr = false;
  this.ocrFileInput.nativeElement.value = ''; // reset lại file input
}
async readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}


  async preprocessImage(base64Image: string): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < imgData.data.length; i += 4) {
          const avg = (imgData.data[i] + imgData.data[i + 1] + imgData.data[i + 2]) / 3;
          imgData.data[i] = imgData.data[i + 1] = imgData.data[i + 2] = avg;
        }
        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = base64Image;
    });
  }

  cleanOcrText(text: string): string {
    return text
      .replace(/[—–‐]/g, '-')
      .replace(/[⁄\/]/g, '/')
      .replace(/Na[ft]onaliyt?/gi, 'Nationality')
      .replace(/Giớitính/g, 'Giới tính')
      .replace(/\s+/g, ' ')
      .trim();
  }

parseCccdOcr(text: string) {
  const cleaned = text.replace(/\r/g, '').trim();
  const lines = cleaned.split('\n').map(l => l.trim()).filter(l => l);

  // === 1. CCCD
  const documentNumber = cleaned.match(/\b[0-9]{12}\b/)?.[0] ?? '';

  // === 2. Họ tên
  let name = '';
  const nameIndex = cleaned.search(/Họ và tên|Full ?name/i);
  if (nameIndex !== -1) {
    const nameZone = cleaned.substring(nameIndex, nameIndex + 120)
      .replace(/[^A-ZÀ-Ỹa-zà-ỹ\s]/g, ' ')
      .replace(/(HỌ VÀ TÊN|FULL ?NAME|ÊN|NGÀY|DATE|DOB)/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const nameMatch = nameZone.match(/([A-ZÀ-Ỹ]{2,}(?:\s+[A-ZÀ-Ỹ]{2,})+)/);
    name = nameMatch?.[1]?.trim() ?? '';
  }

  // === 3. Ngày sinh
  let birthday = '';
  const birthdayMatch = cleaned.match(/([0-9]{2}\/[0-9]{2}\/[0-9]{4})/g);
  if (birthdayMatch?.[0]) {
    const [dd, mm, yyyy] = birthdayMatch[0].split('/');
    birthday = `${yyyy}-${mm}-${dd}`;
  }

    // ===== 4. Giới tính =====
    let rawGender = cleaned.match(/Sex[:\s-]*([A-Za-zÀ-ỹ]+)/i)?.[1]?.toLowerCase() ?? '';
    let gender = '';
    if (rawGender.includes('nữ') || rawGender.includes('nu')) gender = 'Nữ';
    else if (rawGender.includes('nam') || rawGender.includes('nâm') || rawGender.includes('narn')) gender = 'Nam';
  
  // === 5. Quốc tịch
  const nationality = cleaned.match(/Quốc tịch|Nationality[:\s-]*([A-Za-zÀ-ỹ\s]+)/i)?.[1]?.trim() ?? '';

 // Quê quán
  const originMatch = cleaned.match(/origin[:\s\-]*([^|]+?)(?=\s*Nơi thường trú|Place of|residence)/i);
  const origin = originMatch?.[1]?.replace(/có gá s đón/gi, '').trim() ?? '';


  // === 7. Nơi thường trú: lấy dòng sau
  let residence = '';
  const residenceLineIndex = lines.findIndex(line =>
    /Nơi thường trú|Place of residence/i.test(line)
  );
  if (residenceLineIndex !== -1 && lines[residenceLineIndex + 1]) {
    residence = lines[residenceLineIndex + 1];
  }

  return {
    documentNumber,
    name,
    birthday,
    gender,
    nationality,
    origin,
    residence,
  };
}




  async extractTextFromImage(base64Image: string) {
 const { data } = await Tesseract.recognize(base64Image, 'vie');
    console.log('📄 Văn bản OCR thô:', data.text);
    const cleaned = this.cleanOcrText(data.text);
    console.log(cleaned)
    const info = this.parseCccdOcr(cleaned);
    console.log(info)
    if (info) {
      this.name = info.name || this.name;
      this.gender = info.gender || this.gender;
      this.birthday = info.birthday || this.birthday;
      this.nationality = info.nationality || this.nationality;
      this.documentNumber = info.documentNumber || this.documentNumber;
      this.nationality = "Việt Nam";
      this.documentType = "CCCD"
    }
  }

settings = {
  actions: false,
  selectMode: 'single',
  columns: {
    name: { title: 'Họ tên', type: 'string', valuePrepareFunction: (_, row) => row.fullName || row.name },
gender: {
  title: 'Giới tính',
  type: 'string',
  valuePrepareFunction: (_, row) =>
    row.gender === 'M' ? 'Nam' : row.gender === 'F' ? 'Nữ' : row.gender,
},

   birthday: {
  title: 'Ngày sinh',
  type: 'string',
  valuePrepareFunction: (_, row) =>
    (row.birthday || row.dateOfBirth || '').split('T')[0] || '',
},

    nationality: { title: 'Quốc tịch', type: 'string' },
    reason: { title: 'Địa chỉ', type: 'string' }, // ✅ THÊM DÒNG NÀY
    documentType: { title: 'Loại giấy tờ', type: 'string' },
    documentNumber: { title: 'Số giấy tờ', type: 'string' },
    note: { title: 'Ghi chú', type: 'string' },
  // imagePreview: {
  //     title: 'Ảnh giấy tờ',
  //     type: 'html',
  //     valuePrepareFunction: (_: any, row: any) => {
  //       const urls = row.imageUrls || row.images || [];
  //       if (!urls.length) return '';
  //       return urls
  //         .map(
  //           (url: string) =>
  //             `<img src="${url}" width="50" height="35" style="object-fit: cover; margin-right: 4px; border: 1px solid #ddd;"/>`
  //         )
  //         .join('');
  //     },
  //     filter: false,
  //     sort: false,
  //   },

  },
};

  onSave() {
    this.guests.getAll().then(data => {
      this.room.guestList = data;
    });
  }

  onCancel() {
    if (confirm('Bạn có chắc muốn hủy chỉnh sửa?')) {
      this.resetForm();
      this.selectedGuest = null;
      this.isEditing = false;
      this.editingIndex = -1;
    }
  }

  onSelectGuest(event: any) {
    const guest = event.data;
    this.selectedGuest = guest;
    this.name = guest.fullName;
  this.gender = guest.gender === 'M' ? 'Nam' : guest.gender === 'F' ? 'Nữ' : guest.gender;
   this.birthday = guest.birthday?.split('T')[0] || guest.dateOfBirth?.split('T')[0] || '';
    this.nationality = guest.nationality;
    this.address = guest.address;
    this.documentType = guest.documentType;
    this.documentNumber = guest.documentNumber;
  this.address = guest.reason;
    this.note = guest.note;
    this.imagePreviews = [...(guest.images || [])];
    this.capturedFaceImage = guest.faceImage || null;
    this.imageFiles = [];

this.guests.getAll().then((list: any[]) => {
  const index = list.findIndex(g => g.checkInId === guest.checkInId); // 👈 Tốt hơn là dùng checkInId thay vì documentNumber
  if (index !== -1) {
    this.isEditing = true;
    this.editingIndex = index;
  } else {
    this.isEditing = false;
    this.editingIndex = -1;
  }
});

 if (guest.documentNumber) {
  this.apiService.searchImage({ ownerCode: guest.documentNumber }).subscribe({
    next: (res) => {
      const data = res?.data || [];
      this.imageUrls = data.map((img: any) => img.imageUrl);
      this.imagePreviews = [...this.imageUrls];
    },
    error: () => {
      this.imageUrls = [];
      this.imagePreviews = [];
      this.toastrService.danger('Không lấy được ảnh giấy tờ!');
    }
  });
} else {
  this.imageUrls = [];
  this.imagePreviews = [];
}

  }

onDeleteGuest() {
  if (!this.selectedGuest) return;

  Swal.fire({
    title: 'Xác nhận xoá?',
    text: 'Bạn có chắc muốn xoá khách này khỏi danh sách check-in?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xoá',
    cancelButtonText: 'Huỷ',
  }).then((result) => {
    if (result.isConfirmed) {
      this.guests.getAll().then((list: any[]) => {
        const updated = list.filter(g => g !== this.selectedGuest);

        // Nếu khách đã tồn tại trên server (không phải khách mới tạo)
        if (!this.selectedGuest.isNew && this.selectedGuest.checkInId) {
          this.apiService.deleteCheckIn(this.selectedGuest.checkInId).subscribe({
            next: () => {
              this.guests.load(updated);
              this.guestListChange.emit(updated);
              this.toastrService.success('✅ Đã xóa khách khỏi hệ thống!');
              this.selectedGuest = null;
            },
            error: () => {
                this.guests.load(updated);
              this.guestListChange.emit(updated);
              this.toastrService.success('✅ Đã xóa khách khỏi hệ thống!');
              this.selectedGuest = null;
            }
          });
        } else {
          // Nếu là khách vừa mới thêm, chỉ cần xóa local
          this.guests.load(updated);
          this.guestListChange.emit(updated);
          this.selectedGuest = null;
        }
      });
    }
  });
}

  checkDuplicateDocument() {
    if (!this.documentNumber) {
      this.isEditing = false;
      this.editingIndex = -1;
      return;
    }

    this.guests.getAll().then((list: any[]) => {
      const matchedIndex = list.findIndex(g => g.documentNumber === this.documentNumber);
      if (matchedIndex !== -1 && this.selectedGuest && list[matchedIndex].documentNumber === this.selectedGuest.documentNumber) {
        this.isEditing = true;
        this.editingIndex = matchedIndex;
        return;
      }
      if (matchedIndex !== -1) {
        this.isEditing = false;
        this.editingIndex = -1;
        return;
      }
      this.isEditing = false;
      this.editingIndex = -1;
    });
  }

  generateCheckInId(): string {
  const now = new Date();
  const yyyyMMddHHmmss = now.toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `CI${yyyyMMddHHmmss}${random}`;
}
imageUrls: string[] = []; // chứa đường dẫn ảnh được load hoặc upload
onImageSelected(event: any): void {
  const files: File[] = Array.from(event.target.files);
  if (!files || !this.documentNumber) {
    this.toastrService.warning('Cần nhập số giấy tờ trước khi upload!');
    return;
  }

  files.forEach(file => {
    this.apiService.uploadImage(file, this.documentNumber).subscribe({
      next: (res) => {
        this.imageUrls.push(res.imageUrl);
        this.toastrService.success('Tải ảnh thành công!');
      },
      error: () => this.toastrService.danger('Tải ảnh thất bại!')
    });
  });
}

}
