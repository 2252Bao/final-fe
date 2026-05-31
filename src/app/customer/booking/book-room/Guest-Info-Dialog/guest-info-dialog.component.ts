import { Component, Inject, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NB_DIALOG_CONFIG, NbDialogRef, NbDialogService } from '@nebular/theme';

import * as faceapi from 'face-api.js';
import * as Tesseract from 'tesseract.js';
import { ImageViewerDialogComponent } from '../../../../admin/common/Image-Viewer-Dialog/image-viewer-dialog.component';

@Component({
  selector: 'ngx-guest-info-dialog',
  templateUrl: './guest-info-dialog.component.html',
  styleUrls: ['./guest-info-dialog.component.scss'],
})
export class GuestInfoDialogComponent implements AfterViewInit {
  @ViewChild('videoElement', { static: false }) videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;

  room: any;
  guests: LocalDataSource = new LocalDataSource([]);
  selectedGuest: any = null;

  name = '';
  gender = 'Nam';
  birthday = '';
  nationality = '';
  address = '';
  documentType = '';
  documentNumber = '';
  stayReason = '';
  note = '';
  imageFiles: File[] = [];
  imagePreviews: string[] = [];

  showValidation = false;
  isEditing = false;
  editingIndex = -1;

  isSavingFace = false;
  isRunningOcr = false;
  capturedFaceImage: string | null = null;
  savedDescriptor: Float32Array | null = null;
  result = '';

  constructor(
    protected ref: NbDialogRef<GuestInfoDialogComponent>,
    @Inject(NB_DIALOG_CONFIG) protected config: any,
    private dialogService: NbDialogService
  ) {
    this.room = this.config?.context?.room || {};
    this.guests = new LocalDataSource(this.room.guestList || []);
  }

  async ngAfterViewInit() {
    await this.loadFaceModels();
    this.startCamera();
  }

  async loadFaceModels() {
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

  async saveMyFace() {
    this.isSavingFace = true;
    const detection = await faceapi
      .detectSingleFace(this.videoRef.nativeElement, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (detection) {
      this.savedDescriptor = detection.descriptor;
console.log(this.savedDescriptor)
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
        0,
        0,
        200,
        200
      );
      this.capturedFaceImage = tempCanvas.toDataURL('image/png');
      this.result = '✅ Đã lưu khuôn mặt thành công!';
    } else {
      this.result = '❌ Không phát hiện khuôn mặt!';
    }
    this.isSavingFace = false;
  }

  async runOcr() {
    if (this.imagePreviews.length === 0) return;
    this.isRunningOcr = true;

    for (const img of this.imagePreviews) {
      const { data } = await Tesseract.recognize(img, 'vie+eng');
      const text = data.text;
      const info = this.parseCccdOcr(text);
      this.name = info.name || this.name;
      this.gender = info.gender || this.gender;
      this.birthday = info.birthday || this.birthday;
      this.nationality = info.nationality || this.nationality;
      this.documentNumber = info.documentNumber || this.documentNumber;
    }
    this.isRunningOcr = false;
  }
  parseCccdOcr(text: string) {
    const cleaned = text.replace(/\n/g, ' ');
  
    // ===== 1. Số CCCD (12 chữ số) =====
    const documentNumber = cleaned.match(/\b[0-9]{12}\b/)?.[0] ?? '';
  
    // ===== 2. Họ tên =====
    let name = '';
    const nameIndex = cleaned.search(/Họ và tên|Full name/i);
    if (nameIndex !== -1) {
      const nameZone = cleaned.substring(nameIndex, nameIndex + 100);
      const nameMatch = nameZone.match(/\b([A-ZÀ-Ỹ]{2,}(?:\s+[A-ZÀ-Ỹ]{2,})+)\b/);
      name = nameMatch?.[1]?.replace(/[^A-ZÀ-Ỹ\s]/g, '').trim().toUpperCase() ?? '';
    }
  
    // ===== 3. Ngày sinh: dd/MM/yyyy → yyyy-MM-dd =====
    let birthday = '';
    const birthdayMatch = cleaned.match(/([0-9]{2}\/[0-9]{2}\/[0-9]{4})/g);
    if (birthdayMatch?.[0]) {
      let raw = birthdayMatch[0];
      if (raw.startsWith('41/')) raw = raw.replace(/^41\//, '11/'); // sửa lỗi OCR
      const [dd, mm, yyyy] = raw.split('/');
      birthday = `${yyyy}-${mm}-${dd}`; // định dạng cho input[type="date"]
    }
  
    // ===== 4. Giới tính =====
    let rawGender = cleaned.match(/Sex[:\s-]*([A-Za-zÀ-ỹ]+)/i)?.[1]?.toLowerCase() ?? '';
    let gender = '';
    if (rawGender.includes('nữ') || rawGender.includes('nu')) gender = 'Nữ';
    else if (rawGender.includes('nam') || rawGender.includes('nâm') || rawGender.includes('narn')) gender = 'Nam';
  
    // ===== 5. Quốc tịch =====
    const nationality = cleaned.match(/Nationality[:\s-]*([A-Za-zÀ-ỹ\s]+)/i)?.[1]?.trim() ?? '';
  
    // ===== 6. Quê quán =====
    let origin = '';
    const originMatch = cleaned.match(/Place of origin[^A-Za-z0-9]{1,5}([A-ZÀ-Ỹa-zà-ỹ\s,]+)/i);
    if (originMatch) {
      origin = originMatch[1].trim();
    } else {
      origin = cleaned.split(/Place of origin/i)[1]?.split(/Nơi|Place|Quốc tịch|Nationality/i)[0]?.trim() ?? '';
    }
  
    return {
      documentNumber,
      name,
      birthday,
      gender,
      nationality,
      origin,
    };
  }
  

  createGuestObject() {
    return {
      name: this.name,
      gender: this.gender,
      birthday: this.birthday,
      nationality: this.nationality,
      address: this.address,
      documentType: this.documentType,
      documentNumber: this.documentNumber,
      stayReason: this.stayReason,
      note: this.note,
      files: this.imageFiles.map(f => f.name).join(' | '),
      images: [...this.imagePreviews],
      capturedFaceImage: this.capturedFaceImage,
      faceDescriptor: this.savedDescriptor,
    };
  }

  onAddGuest() {
    this.showValidation = true;
    if (!this.name || !this.birthday || !this.nationality || !this.address || !this.documentType || !this.documentNumber || !this.stayReason || this.imagePreviews.length === 0) return;

    this.guests.getAll().then((list: any[]) => {
      const isDuplicate = list.some(g => g.documentNumber === this.documentNumber);
      if (isDuplicate) {
        alert('Căn cước công dân đã tồn tại trong danh sách!');
        return;
      }
      const guest = this.createGuestObject();
      this.guests.append(guest);
      this.resetForm();
      this.showValidation = false;
    });
  }

  onUpdateGuest() {
    if (this.editingIndex === -1) return;
    this.guests.getAll().then((list: any[]) => {
      list[this.editingIndex] = this.createGuestObject();
      this.guests.load(list);
      this.resetForm();
      this.isEditing = false;
      this.editingIndex = -1;
    });
  }

  resetForm() {
    this.name = this.gender = this.birthday = this.nationality = this.address = this.documentType = this.documentNumber = this.stayReason = this.note = '';
    this.gender = 'Nam';
    this.imageFiles = [];
    this.imagePreviews = [];
    this.showValidation = false;
    this.capturedFaceImage = null;
    this.savedDescriptor = null;
  }

  onImageSelected(event: any) {
    const files = Array.from(event.target.files || []) as File[];
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviews.push(reader.result as string);
        this.imageFiles.push(file);
      };
      reader.readAsDataURL(file);
    }
  }

  openImage(index: number) {
    this.dialogService.open(ImageViewerDialogComponent, {
      context: { images: this.imagePreviews, index },
    });
  }

  removeImage(index: number) {
    this.imagePreviews.splice(index, 1);
    this.imageFiles.splice(index, 1);
  }

  onSelectGuest(event: any) {
    const guest = event.data;
    this.selectedGuest = guest;
    this.name = guest.name;
    this.gender = guest.gender;
    this.birthday = guest.birthday;
    this.nationality = guest.nationality;
    this.address = guest.address;
    this.documentType = guest.documentType;
    this.documentNumber = guest.documentNumber;
    this.stayReason = guest.stayReason;
    this.note = guest.note;
    this.imagePreviews = [...(guest.images || [])];
    this.imageFiles = [];
    this.isEditing = false;
    this.editingIndex = -1;

    this.guests.getAll().then((list: any[]) => {
      const index = list.findIndex(g => g.documentNumber === guest.documentNumber);
      if (index !== -1) {
        this.isEditing = true;
        this.editingIndex = index;
      }
    });
  }

  onDeleteGuest() {
    if (!this.selectedGuest) return;
    this.guests.getAll().then((list: any[]) => {
      const updated = list.filter(g => g !== this.selectedGuest);
      this.guests.load(updated);
      this.selectedGuest = null;
    });
  }

  onSave() {
    this.guests.getAll().then(data => {
      this.room.guestList = data;
      this.ref.close();
    });
  }

  onCancel() {
    this.ref.close();
  }

  settings = {
    actions: false,
    selectMode: 'single',
    columns: {
      name: { title: 'Họ tên', type: 'string' },
      gender: { title: 'Giới tính', type: 'string' },
      birthday: { title: 'Ngày sinh', type: 'string' },
      nationality: { title: 'Quốc tịch', type: 'string' },
      documentType: { title: 'Loại giấy tờ', type: 'string' },
      documentNumber: { title: 'Số giấy tờ', type: 'string' },
      note: { title: 'Ghi chú', type: 'string' },
      files: { title: 'Ảnh giấy tờ', type: 'string' },
    },
  };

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
}
