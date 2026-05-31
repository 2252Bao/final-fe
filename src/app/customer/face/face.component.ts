import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import * as faceapi from 'face-api.js';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import { ImageViewerDialogComponent } from '../../branch_management/common/Image-Viewer-Dialog/image-viewer-dialog.component';
import * as Tesseract from 'tesseract.js';

@Component({
  selector: 'ngx-app-face',
  templateUrl: './face.component.html',
  styleUrls: ['./face.component.scss'],
})
export class FaceComponent implements OnInit {
  @ViewChild('videoElement', { static: true }) videoRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('fileInput', { static: false }) fileInput!: ElementRef<HTMLInputElement>;
  isSavingFace = false;
  isRunningOcr = false;
  
  name = '';
  gender = 'Nam';
  birthday = '';
  nationality = '';
  documentType = 'CCCD';
  documentNumber = '';
  note = '';
  result = '';
  showValidation = false;

  imageFiles: File[] = [];
  imagePreviews: string[] = [];
  savedDescriptor: Float32Array | null = null;
  capturedFaceImage: string | null = null;
  isApproved = false;

  constructor(private dialogService: NbDialogService, private toastrService: NbToastrService) {}

  async ngOnInit() {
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

  async saveMyFace() {
    this.isSavingFace = true;
    this.result = '';
    const detection = await faceapi
      .detectSingleFace(this.videoRef.nativeElement, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (detection) {
      this.savedDescriptor = detection.descriptor;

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
      this.capturedFaceImage = null;
    }
    this.isSavingFace = false;
  }

  async recognizeMyFace() {
    if (!this.savedDescriptor) {
      this.result = '⚠️ Vui lòng lưu khuôn mặt trước.';
      return;
    }

    const detection = await faceapi
      .detectSingleFace(this.videoRef.nativeElement, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      this.result = '❌ Không phát hiện khuôn mặt!';
      return;
    }

    const distance = faceapi.euclideanDistance(this.savedDescriptor, detection.descriptor);
    this.result = distance < 0.5 ? '🟢 Khuôn mặt khớp!' : '🔴 Không khớp!';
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

  removeImage(index: number) {
    this.imageFiles.splice(index, 1);
    this.imagePreviews.splice(index, 1);
  }

  openImage(index: number) {
    this.dialogService.open(ImageViewerDialogComponent, {
      context: { images: this.imagePreviews, index },
    });
  }

  onSaveInfo() {
    this.showValidation = true;
    const isValid = this.name && this.birthday && this.nationality && this.documentType && this.documentNumber && this.imagePreviews.length > 0;
    if (!isValid) {
      this.result = '⚠️ Vui lòng điền đầy đủ thông tin và tải ít nhất 1 ảnh giấy tờ.';
      return;
    }

    const data = {
      name: this.name,
      gender: this.gender,
      birthday: this.birthday,
      nationality: this.nationality,
      documentType: this.documentType,
      documentNumber: this.documentNumber,
      note: this.note,
      images: this.imagePreviews,
      faceDescriptor: this.savedDescriptor,
      capturedImage: this.capturedFaceImage,
      isApproved: this.isApproved,
    };

    console.log('✅ Dữ liệu check-in mặc định:', data);
    this.toastrService.success('Đã lưu thông tin check-in thành công!', '✅ Thành công');
    this.result = '';
  }

  async runOcr() {
    if (this.imagePreviews.length === 0) {
      this.toastrService.warning('⚠️ Chưa có ảnh để OCR!', 'Thông báo');
      return;
    }
    this.isRunningOcr = true;
    for (let i = 0; i < this.imagePreviews.length; i++) {
      const preprocessed = await this.preprocessImage(this.imagePreviews[i]);
      await this.extractTextFromImage(preprocessed);
    }
    this.isRunningOcr = false;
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

        // Convert to grayscale
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < imgData.data.length; i += 4) {
          const avg = (imgData.data[i] + imgData.data[i + 1] + imgData.data[i + 2]) / 3;
          imgData.data[i] = imgData.data[i + 1] = imgData.data[i + 2] = avg;
        }

        ctx.putImageData(imgData, 0, 0);

        // Increase contrast
        ctx.filter = 'contrast(140%) brightness(110%)';
        ctx.drawImage(canvas, 0, 0);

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
      .replace(/Họ và tên.*?:?\s*[-~x\\/\s]+/gi, 'Họ và tên / Full name: ')
      .replace(/\s+/g, ' ')
      .trim();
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
  
  
  
  
  
  


  async extractTextFromImage(base64Image: string) {
    const { data } = await Tesseract.recognize(base64Image, 'vie+eng', {
      logger: m => console.log(m),
    });

    console.log('📄 Văn bản OCR:', data.text);
    const cleanedText = this.cleanOcrText(data.text);
    const info = this.parseCccdOcr(cleanedText);
    if (info) {
      this.name = info.name || this.name;
this.gender = info.gender || this.gender;
this.birthday = info.birthday || this.birthday;
this.nationality = info.nationality || this.nationality;
this.documentNumber = info.documentNumber || this.documentNumber;
//this.note = info.origin || this.note;

    }
    console.log(info)
  }
}
