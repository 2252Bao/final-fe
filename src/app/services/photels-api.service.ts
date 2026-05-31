import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

// =================== INTERFACES ===================

// 📚 area.model.ts
export interface Area {
  areaCode: string;
  areaName: string;
  note?: string;
  active: boolean;
  inspected: string; // 'A' | 'R' | 'W'
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
}
// =================== CHAT DTOs / MODELS ===================

// Request tạo/cập nhật ChatBox (đúng với CreateChatBoxRequest BE)
export interface CreateChatBoxRequest {
  chatBoxCode: string;
  customerCode?: string | null;
  employeeCode?: string | null;
  bookingCode?: string | null;
  roomCode?: string | null;
}
export type BookingCsvRow = {
  BranchCode: string;
  RoomTypeCode: string;
  AdultCount: number;
  ChildCount: number;
  NightCount: number;
  Month: number;
  IsWeekend: number;

  s_airport_pickup: number;
  s_gym_card: number;
  s_lunch_buffet: number;
  s_swimming: number;
  s_sauna: number;
  s_motorbike_rent: number;
  s_cleaning: number;
  s_laundry: number;
  s_massage: number;
  s_karaoke: number;
  s_dinner_buffet: number;
  s_tour_car: number;
  s_speedboat: number;
  s_seafood_buffet: number;
  s_monthly_swim: number;
};
// ChatBox model trả về từ BE (nếu BE không trả messages thì để optional)
export interface ChatBoxDto {
  chatBoxCode: string;
  customerCode?: string | null;
  employeeCode?: string | null;
  bookingCode?: string | null;
  roomCode?: string | null;
  status?: string | null;
  active: boolean;
  dateCreate: string; // ISO
  dateModify: string; // ISO
}

// CustomerSendMessageRequest BE
export interface CustomerSendMessageRequest {
  senderCode: string; // bạn đang dùng senderCode = chatBoxCode
  messageType?: "TEXT" | "IMAGE" | string;
  messageText?: string | null;
  imageUrl?: string | null;
}

// EmployeeSendMessageRequest BE
export interface EmployeeSendMessageRequest {
  chatBoxCode: string;
  employeeCode: string;
  messageType?: "TEXT" | "IMAGE" | string;
  messageText?: string | null;
  imageUrl?: string | null;
}

// Message DTO trả về qua hub / history (tùy BE)
export interface ChatMessageDto {
  messageId: string;
  chatBoxCode: string;
  senderCode: string;
  senderRole: string; // "CUSTOMER" | "EMPLOYEE" | "AI"
  messageType: string; // "TEXT" | "IMAGE"
  messageText?: string | null;
  imageUrl?: string | null;
  isRead: boolean;
  sentAt: string; // ISO
  isFromAI: boolean;
  confidence?: number | null;
}

// Response send của BE
export interface SendMessageResponse {
  aiResponse?: string; // BE đang trả AiResponse
  confidence?: number;
  message?: string;
}

// Waiting list item DTO (đúng theo WaitingListItemDto BE)
export interface WaitingListItemDto {
  chatBoxCode: string;
  customerCode?: string | null;
  employeeCode?: string | null;
  status: string;
  dateCreate: string;
  dateModify: string;
  lastMessageText?: string | null;
  lastMessageTime?: string | null;
  unreadCount: number;
}

// History response shape (đúng theo BE trả)
export interface ChatHistoryResponse {
  success: boolean;
  data: {
    chatBox: {
      chatBoxCode: string;
      customerCode?: string | null;
      employeeCode?: string | null;
      status?: string | null;
      dateCreate: string;
      dateModify: string;
    };
    messages: ChatMessageDto[];
    totalMessages: number;
    page: number;
    pageSize: number;
  };
}

// Generic wrapper kiểu { success, data, count }
export interface ApiListResponse<T> {
  success: boolean;
  data: T;
  count?: number;
}

// 📚 area-of-room.model.ts
export interface AreaOfRoom {
  areaOfRoomCode: string;
  roomCode: string;
  areaCode: string;
  active: boolean;
  inspected: string; // 'A' | 'R' | 'W'
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
}

// 📚 asset-of-room.model.ts
export interface AssetOfRoom {
  assetOfRoomCode: string;
  roomCode: string;
  assetTypeCode: string;
  depreciationRate: number;
  condition: string;
  damageRate: number;
}

// 📚 asset-of-room-type.model.ts
export interface AssetOfRoomType {
  assetOfRoomTypeCode: string;
  roomTypeCode: string;
  assetTypeCode: string;
  quantity: number;
}

// 📚 asset-type.model.ts
export interface AssetType {
  assetTypeCode: string;
  assetTypeName: string;
  originAssetTypePrice: number;
  note?: string;
  active: boolean;
  inspected: string; // 'A' | 'R' | 'W'
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  reason?: string;
  changeDetail?: string;
}

// 📚 booking.model.ts
export interface Booking {
  bookingCode: string;
  invoiceCode: string;
  roomCode: string;
  branchCode: string;
  actualCheckIn: Date;
  actualCheckOut: Date;
  numAdult: number;
  numChildren: number;
  numBaby: number;
  numAdultExtra: number;
  numChildrenExtra: number;
  extraAdultFee: number;
  extraChildrenFee: number;
  baseRoomFee: number;
  numRentDays: number;
  price: number;
  bookingStatus: string; // e.g., 'Đang đặt'
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// =================== AI / ML DTOs ===================

export interface BookingPredictRequest {
  branchCode?: string | null;
  roomTypeCode?: string | null;
  adultCount: number;
  childCount: number;
  nightCount: number;
  month: number;
  isWeekend: number; // 0/1 hoặc float theo BE
}
export interface ServicePredictionResult {
  serviceCode: string;
  serviceName: string;
  score: number;
}

export interface PredictServicesResponse {
  suggestedServices: ServicePredictionResult[];
}
export interface ServicePredictionResult {
  serviceCode: string;
  serviceName: string;
  score: number;
}

export interface PredictServicesResponse {
  suggestedServices: ServicePredictionResult[];
}

export interface OccupancyPredictRequest {
  branch?: string | null;   // Branch = provinceCode hoặc branchCode
  month?: number | null;
  day?: number | null;
  season?: string | null;   // "1".."4" hoặc null
}

export interface PredictOccupancyResponse {
  predictedValue: number;
  type: string;
  description: string;
}

export interface TrainResponse {
  message?: string;
  Message?: string;
  output?: string;
  Output?: string;
  records?: number;
  Records?: number;
  file?: string;
  File?: string;
  success?: boolean;
}

export interface OccupancyCsvRow {
  branch: string;
  month: number;
  day: number;
  season: number;
  occupancyRate: number;
}

export interface GetOccupancyDataResponse {
  total: number;
  page?: number | null;
  pageSize?: number | null;
  data: OccupancyCsvRow[];
}


// 📚 branch.model.ts
export interface Branch {
  branchCode: string;
  branchName: string;
  hotelCode: string;
  hotelType: string;
  phoneNumber?: string;
  email?: string;
  address?: string;
  locationUrl?: string;
  latitude?: number;
  longitude?: number;
  placeId?: string;
  description?: string;
  active: boolean;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
}
export type OccupancyRow = {
  Branch: string;
  Month: number;
  Day: number;
  Season: number;
  OccupancyRate: number; // 0..1 or 0..100 (BE bạn đang ghi csv)
};
// 📚 branch-facility.model.ts
export interface BranchFacility {
  branchFacilityCode: string;
  branchFacilityName: string;
  active: boolean;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
}

// 📚 branch-review.model.ts
export interface BranchReview {
  branchReviewId: string;
  branchCode: string;
  bookingCode: string;
  userCode: string;
  reviewerName: string;
  reviewDate: Date;
  content?: string;
  rating: number;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
}

// 📚 cloudinary-settings.model.ts
export interface CloudinarySettings {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

// 📚 create-account-request.model.ts
export interface CreateAccountRequest {
  email?: string;
  roleName?: string; // "Customer" hoặc "Employee"
}

// 📚 customer.model.ts
export interface Customer {
  customerCode: string;
  customerName: string;
  phoneNumber: string;
  email?: string;
  password?: string;
  gender?: string; // 'M' | 'F' | 'O'
  dateOfBirth?: Date;
  address?: string;
  customerRank?: string;
  totalBooking: number;
  totalInvoice: number;
  totalSpent: number;
  accountStatus: string; // e.g., "Chưa tạo tài khoản"
  changePassword: boolean;
  active: boolean;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  nationality?: string;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 customer-request.model.ts
export interface CustomerRequest {
  requestCode: string;
  bookingCode: string;
  customerCode: string;
  type: string;
  content: string;
  status: string;
  assignedTo?: string;
  resolution?: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
}

// 📚 chat-box.model.ts
export interface ChatBox {
  chatBoxCode: string;
  customerCode: string;
  employeeCode: string;
  bookingCode: string;
  roomCode: string;
  active: boolean;
  dateCreate: Date;
  dateModify: Date;
  messages: ChatMessage[];
}

// 📚 chat-message.model.ts
export interface ChatMessage {
  messageId: string;
  chatBoxCode: string;
  senderCode: string;
  senderRole: string; // "EMP" | "CUS"
  messageType: string; // "text", "image", etc.
  messageText?: string;
  imageUrl?: string;
  isRead: boolean;
  sentAt: Date;
  chatBox: ChatBox; // Nested chatBox info
}

// 📚 check-in-of-booking.model.ts
export interface CheckInOfBooking {
  checkInId: string;
  bookingCode: string;
  customerCode: string;
  fullName: string;
  gender: string; // 'M' | 'F'
  dateOfBirth: Date;
  nationality: string;
  documentType: string;
  documentNumber: string;
  documentImageUrl?: string;
  faceImageUrl?: string;
  note?: string;
  reason?: string;
  changeDetail?: string;
  createUserCode: string;
  modifyUserCode: string;
  active: boolean;
  inspected: string; // e.g., 'A', 'R', 'W'
  dateCreate: Date;
  dateModify: Date;
}

// 📚 default-check-in-info.model.ts
export interface DefaultCheckInInfo {
  defaultCheckInId: string;
  customerCode: string;
  fullName: string;
  gender: string; // 'M' | 'F'
  dateOfBirth: Date;
  nationality: string;
  documentType: string;
  documentNumber: string;
  documentImageUrl?: string;
  faceImageUrl?: string;
  note?: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
}

// 📚 employee.model.ts
export interface Employee {
  employeeCode: string;
  employeeName: string;
  identityNumber: string;
  phoneNumber: string;
  email?: string;
  password?: string;
  gender: string; // 'M' | 'F'
  dateOfBirth?: Date;
  address?: string;
  position: string;
  roleCode: string;
  accountStatus: string;
  changePassword: boolean;
  active: boolean;
  inspected: string; // 'A' | 'R' | 'W'
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;

  // 🔥 Thêm các trường chi nhánh
  branchCode?: string; // Mã chi nhánh
  branchName?: string; // Tên chi nhánh
}

// 📚 facility-of-branch.model.ts
export interface FacilityOfBranch {
  facilityOfBranchCode: string;
  branchCode: string;
  branchFacilityCode: string;
  note?: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
}
// =================== CHAT CONFIG DTOs ===================

export interface ChatConfigRequest {
  aiAddress: string;
  customerAddress: string;
  defaultConfidence: number; // 0..1
  referenceLinks: string[];
}

export interface ChatConfigResponse {
  aiAddress: string;
  customerAddress: string;
  defaultConfidence: number; // 0..1
  referenceLinks: string[];
}

// 📚 facility-of-room-type.model.ts
export interface FacilityOfRoomType {
  facilityOfRoomTypeCode: string;
  roomTypeCode: string;
  roomTypeFacilityCode: string;
}

// 📚 forgot-password-request.model.ts
export interface ForgotPasswordRequest {
  email?: string;
}

// 📚 goods.model.ts
export interface Goods {
  goodsCode: string;
  goodsName: string;
  goodsGroupCode: string;
  stockQuantity: number;
  unit: string;
  costPrice: number;
  salePrice: number;
  active: boolean;
  inspected: string; // 'A' | 'R' | 'W'
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 goods-group.model.ts
export interface GoodsGroup {
  goodsGroupCode: string;
  goodsGroupName: string;
  goodsUnitCode: string;
  active: boolean;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
}

// 📚 image.model.ts
export interface Image {
  imageCode: string;
  ownerCode: string;
  imageUrl: string;
  publicId?: string;
}

// 📚 invoice.model.ts
export interface Invoice {
  invoiceCode: string;
  customerCode: string;
  branchCode: string;
  invoiceDate: Date;
  checkInDate: Date;
  checkOutDate: Date;
  totalAmount: number;
  paymentStatus: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 invoice-asset-damage.model.ts
export interface InvoiceAssetDamage {
  invoiceAssetDamageCode: string;
  invoiceCode: string;
  assetTypeCode: string;
  roomCode: string;
  quantity: number;
  originPrice: number;
  damageRate: number;
  compensationPrice: number;
  totalAmount: number;
  damageDescription?: string;
  note?: string;
}

// 📚 invoice-goods.model.ts
export interface InvoiceGoods {
  invoiceGoodsCode: string;
  invoiceCode: string;
  goodsCode: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  salePrice: number;
  totalAmount: number;
  note?: string;
}

// 📚 invoice-payment.model.ts
export interface InvoicePayment {
  paymentId: string;
  invoiceCode: string;
  customerCode: string;
  branchCode: string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
  depositAmount: number;
  depositStatus: string;
  vnpayTransactionId?: string;
  vnpayOrderInfo?: string;
  vnpayResponseCode?: string;
  returnUrl?: string;
  paymentTime?: Date;
  rawResponse?: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
}

// 📚 invoice-service.model.ts
export interface InvoiceService {
  invoiceServiceCode: string;
  invoiceCode: string;
  serviceCode: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  salePrice: number;
  totalAmount: number;
  note?: string;
}

// 📚 login-request.model.ts
export interface LoginRequest {
  email?: string;
  password?: string;
}

// 📚 price-category.model.ts
export interface PriceCategory {
  priceCategoryCode: string;
  priceCategoryName: string;
  active: boolean;
  inspected: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 price-category-of-room-type.model.ts
export interface PriceCategoryOfRoomType {
  priceCategoryOfRoomTypeCode: string;
  roomTypeCode: string;
  priceCategoryCode: string;
  active: boolean;
  inspected: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 price-list.model.ts
export interface PriceList {
  priceListCode: string;
  priceListName: string;
  startDate: Date;
  endDate: Date;
  active: boolean;
  inspected: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 price-list-detail.model.ts
export interface PriceListDetail {
  priceListDetailCode: string;
  priceListCode: string;
  roomTypeCode: string;
  price: number;
  extendChildrenPrice: number;
  extendAdultPrice: number;
}

// 📚 register-request.model.ts
export interface RegisterRequest {
  customerName?: string;
  phoneNumber?: string;
  email?: string;
  password?: string;
}

// 📚 reset-password-request.model.ts
export interface ResetPasswordRequest {
  email?: string;
  code?: string;
  newPassword?: string;
}

// 📚 role-detail.model.ts
export interface RoleDetail {
  roleCode: string;
  roleName: string;
  description?: string;
  active: boolean;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
}

// 📚 role-permission.model.ts
export interface RolePermission {
  rolePermissionCode: string;
  roleCode: string;
  screenName: string;
  active: boolean;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
}

// 📚 room.model.ts
export interface Room {
  roomCode: string;
  branchCode: string;
  roomTypeCode: string;
  roomName: string;
  roomStatus: string;
  createUserCode: string;
  modifyUserCode: string;
  active: boolean;
  inspected: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 room-creation-request.model.ts
export interface RoomCreationRequest {
  requestCode: string;
  branchCode: string;
  roomName: string;
  roomTypeCode: string;
  areaCode?: string;
  quantity: number;
  reason?: string;
  status: string;
  approvedBy?: string;
  approvalDate?: Date;
  note?: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
}

// 📚 room-type.model.ts
export interface RoomType {
  roomTypeCode: string;
  roomTypeName: string;
  createUserCode: string;
  modifyUserCode: string;
  originalPrice: number;
  sAdult: number;
  sChildren: number;
  sPeople: number;
  mAdult: number;
  mChildren: number;
  mPeople: number;
  baby: number;
  area: number;
  active: boolean;
  inspected: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 room-type-facility.model.ts
export interface RoomTypeFacility {
  roomTypeFacilityCode: string;
  roomTypeFacilityName: string;
  active: boolean;
  inspected: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 service.model.ts
export interface Service {
  serviceCode: string;
  serviceName: string;
  serviceGroupCode: string;
  durationMinute: number;
  costPrice: number;
  salePrice: number;
  unit: string;
  active: boolean;
  inspected: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
  reason?: string;
  changeDetail?: string;
}

// 📚 service-group.model.ts
export interface ServiceGroup {
  serviceGroupCode: string;
  serviceGroupName: string;
  serviceUnitCode: string;
  active: boolean;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  note?: string;
}

// 📚 suitability.model.ts
export interface Suitability {
  suitabilityCode: string;
  suitabilityName: string;
  note?: string;
  active: boolean;
  inspected: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  reason?: string;
  changeDetail?: string;
}

// 📚 suitability-of-room-type.model.ts
export interface SuitabilityOfRoomType {
  roomTypeSuitabilityCode: string;
  roomTypeCode: string;
  suitabilityCode: string;
  active: boolean;
  inspected: string;
  createUserCode: string;
  modifyUserCode: string;
  dateCreate: Date;
  dateModify: Date;
  reason?: string;
  changeDetail?: string;
}

// 📚 websocket-handler.ts
// (Lưu ý: không cần interface mà chỉ là xử lý WebSocket trong backend)

// models/branch-type.model.ts
export interface BranchType {
  branchTypeCode: string; // Mã loại chi nhánh
  branchTypeName: string; // Tên loại chi nhánh
  description?: string; // Mô tả loại chi nhánh
  active: boolean; // Trạng thái hoạt động
  inspected: string; // A: Approved, R: Rejected, W: Waiting
  createUserCode: string; // Người tạo
  modifyUserCode: string; // Người chỉnh sửa
  dateCreate: string; // Ngày tạo (ISO string)
  dateModify: string; // Ngày cập nhật (ISO string)
  reason?: string; // Lý do thay đổi
  changeDetail?: string; // Chi tiết thay đổi
}

// models/branch-type-of-branch.model.ts
export interface BranchTypeOfBranch {
  branchTypeOfBranchCode: string; // Mã phân loại chi nhánh
  branchCode: string; // Mã chi nhánh
  branchTypeCode: string; // Mã loại chi nhánh
}

// models/GoodsUnit.model.ts
export interface GoodsUnit {
  goodsUnitCode: string; // Mã đơn vị hàng hóa
  goodsUnitName: string; // Tên đơn vị hàng hóa
  active: boolean; // Trạng thái hoạt động
  createUserCode: string; // Người tạo
  modifyUserCode: string; // Người chỉnh sửa
  dateCreate: string; // Ngày tạo (ISO string)
  dateModify: string; // Ngày cập nhật (ISO string)
}

// models/ServiceUnit.model.ts
export interface ServiceUnit {
  serviceUnitCode: string; // Mã đơn vị dịch vụ
  serviceUnitName: string; // Tên đơn vị dịch vụ
  active: boolean; // Trạng thái hoạt động
  createUserCode: string; // Người tạo
  modifyUserCode: string; // Người chỉnh sửa
  dateCreate: string; // Ngày tạo (ISO string)
  dateModify: string; // Ngày cập nhật (ISO string)
  note: string;
}

export interface SystemSettings {
  settingCode: string; // Mã cài đặt
  settingName: string; // Tên cài đặt
  checkInStartHour: number; // Thời gian bắt đầu check-in (giờ)
  checkOutDeadlineHour: number; // Thời gian checkout trước (giờ)
  earlyCheckInHoursAsOneDay: number; // Số giờ check-in sớm tính 1 ngày
  lateCheckOutHoursAsOneDay: number; // Số giờ check-out trễ tính 1 ngày
  earlyCheckInFeePerHour: number; // Số tiền / giờ check-in sớm
  lateCheckOutFeePerHour: number; // Số tiền / giờ check-out trễ
  active: boolean; // Trạng thái hoạt động
  createUserCode: string; // Người tạo
  modifyUserCode: string; // Người chỉnh sửa
  dateCreate: string; // Ngày tạo (ISO)
  dateModify: string; // Ngày cập nhật (ISO)
  note?: string; // Ghi chú (nullable)
}

@Injectable({
  providedIn: "root",
})
export class PhotelApiService {
  private readonly BASE_URL = "https://localhost:7160/api"; // Thay đổi theo server của bạn

  constructor(private http: HttpClient) {}

  // =================== Area ===================
  createArea(data: Area): Observable<Area> {
    return this.http.post<Area>(`${this.BASE_URL}/Area`, data);
  }

  updateArea(code: string, data: Partial<Area>): Observable<Area> {
    return this.http.put<Area>(`${this.BASE_URL}/Area/${code}`, data);
  }

  deleteArea(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Area/${code}`);
  }

  searchArea(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Area/search`, { params });
  }

  getChatBoxes(): Observable<ChatBoxDto[]> {
    return this.http.get<ChatBoxDto[]>(`${this.BASE_URL}/chatbox`);
  }

  searchChatBox(params?: {
    customerCode?: string;
    bookingCode?: string;
    employeeCode?: string;
    roomCode?: string;
  }): Observable<ChatBoxDto[]> {
    // dùng params trực tiếp là được
    return this.http.get<ChatBoxDto[]>(`${this.BASE_URL}/chatbox/search`, {
      params: params as any,
    });
  }

  createChatBox(req: CreateChatBoxRequest): Observable<ChatBoxDto> {
    return this.http.post<ChatBoxDto>(`${this.BASE_URL}/chatbox`, req);
  }

  updateChatBox(
    chatBoxCode: string,
    req: CreateChatBoxRequest,
  ): Observable<ChatBoxDto> {
    return this.http.put<ChatBoxDto>(
      `${this.BASE_URL}/chatbox/${encodeURIComponent(chatBoxCode)}`,
      req,
    );
  }

  deleteChatBox(chatBoxCode: string): Observable<any> {
    return this.http.delete(
      `${this.BASE_URL}/chatbox/${encodeURIComponent(chatBoxCode)}`,
    );
  }

  // ---------- ChatMessage ----------
  sendCustomerMessage(req: CustomerSendMessageRequest): Observable<any> {
    // BE trả Ok({ AiResponse, Confidence }) hoặc Ok({ Message = ... })
    return this.http.post<any>(`${this.BASE_URL}/chatmessage/send`, req);
  }

  sendEmployeeMessage(req: EmployeeSendMessageRequest): Observable<any> {
    // BE trả Ok({ success = true, data = ... })
    return this.http.post<any>(
      `${this.BASE_URL}/chatmessage/employee-send`,
      req,
    );
  }

  getWaitingList(): Observable<ApiListResponse<WaitingListItemDto[]>> {
    return this.http.get<ApiListResponse<WaitingListItemDto[]>>(
      `${this.BASE_URL}/chatmessage/waiting-list`,
    );
  }

  getChatHistory(
    customerCode: string,
    page = 1,
    pageSize = 50,
  ): Observable<ChatHistoryResponse> {
    const params = new HttpParams()
      .set("page", String(page))
      .set("pageSize", String(pageSize));

    return this.http.get<ChatHistoryResponse>(
      `${this.BASE_URL}/chatmessage/history/${encodeURIComponent(customerCode)}`,
      { params },
    );
  }

  completeSupport(chatBoxCode: string): Observable<any> {
    return this.http.patch(
      `${this.BASE_URL}/chatmessage/complete-support/${encodeURIComponent(chatBoxCode)}`,
      {}, // PATCH body rỗng
    );
  }
  // =================== SystemSettings ===================
  createSystemSetting(data: SystemSettings): Observable<SystemSettings> {
    return this.http.post<SystemSettings>(
      `${this.BASE_URL}/system-settings`,
      data,
    );
  }
  // =================== Chat Config ===================
  /** GET: api/chat-config */
  getChatConfig(): Observable<ChatConfigResponse> {
    return this.http.get<ChatConfigResponse>(`${this.BASE_URL}/chat-config`);
  }

  /** POST: api/chat-config */
  updateChatConfig(req: ChatConfigRequest): Observable<any> {
    return this.http.post(`${this.BASE_URL}/chat-config`, req);
  }

  updateSystemSetting(
    code: string,
    data: Partial<SystemSettings>,
  ): Observable<SystemSettings> {
    return this.http.put<SystemSettings>(
      `${this.BASE_URL}/system-settings/${code}`,
      data,
    );
  }

  deleteSystemSetting(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/system-settings/${code}`);
  }

  searchSystemSettings(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/system-settings/search`, { params });
  }
  // =================== AreaOfRoom ===================
  createAreaOfRoom(data: AreaOfRoom): Observable<AreaOfRoom> {
    return this.http.post<AreaOfRoom>(`${this.BASE_URL}/AreaOfRoom`, data);
  }

  updateAreaOfRoom(
    code: string,
    data: Partial<AreaOfRoom>,
  ): Observable<AreaOfRoom> {
    return this.http.put<AreaOfRoom>(
      `${this.BASE_URL}/AreaOfRoom/${code}`,
      data,
    );
  }

  deleteAreaOfRoom(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/AreaOfRoom/${code}`);
  }

  searchAreaOfRoom(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/AreaOfRoom/search`, { params });
  }

  updateAreaCodesForRoom(
    roomCode: string,
    areaCodes: string[],
  ): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/AreaOfRoom/update-area?roomCode=${roomCode}`,
      areaCodes,
    );
  }

  // =================== AssetOfRoomType ===================
  createAssetOfRoomType(data: AssetOfRoomType): Observable<AssetOfRoomType> {
    return this.http.post<AssetOfRoomType>(
      `${this.BASE_URL}/AssetOfRoomType`,
      data,
    );
  }

  updateAssetOfRoomType(
    code: string,
    data: Partial<AssetOfRoomType>,
  ): Observable<AssetOfRoomType> {
    return this.http.put<AssetOfRoomType>(
      `${this.BASE_URL}/AssetOfRoomType/${code}`,
      data,
    );
  }

  deleteAssetOfRoomType(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/AssetOfRoomType/${code}`);
  }

  searchAssetOfRoomType(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/AssetOfRoomType/search`, { params });
  }

  deleteAssetOfRoomTypeByRoomTypeCode(roomTypeCode: string): Observable<any> {
    return this.http.delete(
      `${this.BASE_URL}/AssetOfRoomType/delete-by-roomtype/${roomTypeCode}`,
    );
  }

  // =================== AssetType ===================
  createAssetType(data: AssetType): Observable<AssetType> {
    return this.http.post<AssetType>(`${this.BASE_URL}/AssetType`, data);
  }

  updateAssetType(
    code: string,
    data: Partial<AssetType>,
  ): Observable<AssetType> {
    return this.http.put<AssetType>(`${this.BASE_URL}/AssetType/${code}`, data);
  }

  deleteAssetType(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/AssetType/${code}`);
  }

  searchAssetType(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/AssetType/search`, { params });
  }

  // ================= CUSTOMER API =================
  createCustomer(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Customer`, data);
  }

  updateCustomer(customerCode: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/Customer/${customerCode}`, data);
  }

  deleteCustomer(customerCode: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Customer/${customerCode}`);
  }

  registerCustomer(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Customer/register/`, data);
  }

  verifyEmail(email: string, code: string): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/Customer/verify-email?email=${email}&code=${code}`,
      {},
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Customer/forgot-password`, email);
  }

  resetPassword(
    email: string,
    code: string,
    newPassword: string,
  ): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/Customer/reset-password?email=${email}&code=${code}&newPassword=${newPassword}`,
      {},
    );
  }

  login(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Customer/login`, data);
  }

  searchCustomer(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Customer/search`, { params });
  }
  createCustomerAccount(customerCode: string): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/Customer/${customerCode}/create-account`,
      {},
    );
  }

  // ✅ Đổi mật khẩu khi khách đã đăng nhập
  changePassword(
    customerCode: string,
    oldPassword: string,
    newPassword: string,
  ): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/Customer/${customerCode}/change-password`,
      {
        oldPassword,
        newPassword,
      },
    );
  }

  // ✅ Xác thực email sau khi đăng ký
  verifyRegistration(email: string, code: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Customer/verify-registration`, {
      email,
      code,
    });
  }

  // ✅ Gửi lại mã xác nhận
  resendVerificationCode(email: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Customer/resend-code`, {
      email,
    });
  }
  // ================= EMPLOYEE API =================
  createEmployee(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Employee`, data);
  }

  updateEmployee(employeeCode: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/Employee/${employeeCode}`, data);
  }

  deleteEmployee(employeeCode: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Employee/${employeeCode}`);
  }

  searchEmployee(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Employee/search`, { params });
  }

  changeEmployeePassword(
    employeeCode: string,
    oldPassword: string,
    newPassword: string,
  ): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/Employee/${employeeCode}/change-password`,
      {
        oldPassword,
        newPassword,
      },
    );
  }
  resendEmployeeResetCode(email: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Employee/resend-code`, { email });
  }
  createEmployeeAccount(employeeCode: string): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/Employee/${employeeCode}/create-account`,
      {},
    );
  }
  // Gửi mã xác nhận và mật khẩu mới vào email
  forgotEmployeePassword(email: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Employee/forgot-password`, {
      email,
    });
  }

  // Reset mật khẩu từ mã xác nhận
  resetEmployeePassword(
    email: string,
    code: string,
    newPassword: string,
  ): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Employee/reset-password`, {
      email,
      code,
      newPassword,
    });
  }

  // 🔥 Thêm gọi API đăng nhập
  loginEmployee(email: string, password: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Employee/login`, {
      email,
      password,
    });
  }
  // createEmployeeByAdmin(data: any): Observable<any> {
  //   return this.http.post(`${this.BASE_URL}/Employee/create/employee/byAdmin`, data);
  // }

  // ================= CHATBOX API =================
 trainBooking(): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ai/train-booking`, {});
  }

  /** GET: api/ai/download-occupancy-template (trả file xlsx) */
  downloadOccupancyTemplate(): Observable<Blob> {
    return this.http.get(`${this.BASE_URL}/ai/download-occupancy-template`, {
      responseType: 'blob',
    });
  }

  /** POST: api/ai/train-occupancy (upload excel FormData) */
  trainOccupancy(excelFile: File): Observable<any> {
    const form = new FormData();
    // BE param tên "excelFile"
    form.append('excelFile', excelFile, excelFile.name);

    return this.http.post(`${this.BASE_URL}/ai/train-occupancy`, form);
  }

  /** POST: api/ai/predict-services */
  predictServices(req: BookingPredictRequest): Observable<PredictServicesResponse> {
    return this.http.post<PredictServicesResponse>(`${this.BASE_URL}/ai/predict-services`, req);
  }

  /** POST: api/ai/predict-occupancy */
  predictOccupancy(req: OccupancyPredictRequest): Observable<PredictOccupancyResponse> {
    return this.http.post<PredictOccupancyResponse>(`${this.BASE_URL}/ai/predict-occupancy`, req);
  }

  /** POST: api/ai/occupancy/export-daily */
  exportDailyOccupancy(): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ai/occupancy/export-daily`, {});
  }

  /** POST: api/ai/occupancy/replace-daily */
  replaceAndTrainOccupancy(): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ai/occupancy/replace-daily`, {});
  }

  /** GET: api/ai/occupancy/data?page=1&pageSize=50&all=false */
  getOccupancyData(params?: { page?: number; pageSize?: number; all?: boolean }): Observable<GetOccupancyDataResponse> {
    const httpParams = new HttpParams({ fromObject: (params as any) ?? {} });
    return this.http.get<GetOccupancyDataResponse>(`${this.BASE_URL}/ai/occupancy/data`, { params: httpParams });
  }
  checkInBooking(bookingCode: string, checkInTime: Date): Observable<any> {
    return this.http.put(
      `${this.BASE_URL}/booking/${bookingCode}/checkin`,
      checkInTime,
    );
  }

  // Check-out
  checkOutBooking(bookingCode: string, checkOutTime: Date): Observable<any> {
    return this.http.put(
      `${this.BASE_URL}/booking/${bookingCode}/checkout`,
      checkOutTime,
    );
  }
  // ================= CHAT MESSAGE API =================
  getMessages(chatBoxCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/chatmessage/${chatBoxCode}`);
  }

  sendMessage(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/chatmessage/send`, data);
  }

  deleteMessage(messageId: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/chatmessage/${messageId}`);
  }
getAiBookingData(page = 1, pageSize = 50, all = false): Observable<any> {
  const params = new HttpParams()
    .set('page', String(page))
    .set('pageSize', String(pageSize))
    .set('all', String(all));

  return this.http.get<any>(`${this.BASE_URL}/ai/booking/data`, { params });
}
  // FacilityOfRoomType
  createFacilityOfRoomType(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/FacilityOfRoomType`, data);
  }

  updateFacilityOfRoomType(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/FacilityOfRoomType/${code}`, data);
  }

  deleteFacilityOfRoomType(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/FacilityOfRoomType/${code}`);
  }

  searchFacilityOfRoomType(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/FacilityOfRoomType/search`, {
      params,
    });
  }


  /** NEW: POST /ai/occupancy/export-training-data */
 

  /** NEW: POST /ai/occupancy/merge-and-train */
 
  /** NEW: POST /ai/predict-occupancy */


  // =========================
  // BOOKING (train service suggestion)
  // =========================

  /** ✅ Map lại method cũ getAiBookingData -> /ai/booking/data */


  /** NEW: GET /ai/download-booking-template */


  /** NEW: POST /ai/upload-all-booking-data (replace) */
 

  /** NEW: POST /ai/add-booking-data (append) */
 

  /** NEW: POST /ai/booking/export-training-data */
 



trainBookingModels(): Observable<any> {
  return this.http.post(`${this.BASE_URL}/ai/train-booking`, {});
}


uploadAllOccupancyData(data: OccupancyRow[]): Observable<any> {
  return this.http.post(`${this.BASE_URL}/ai/upload-all-occupancy-data`, data);
}

/** POST /ai/add-occupancy-data (append thêm) */
addOccupancyData(data: OccupancyRow[]): Observable<any> {
  return this.http.post(`${this.BASE_URL}/ai/add-occupancy-data`, data);
}
  /** NEW: POST /ai/upload-all-booking-data (replace) */
  uploadAllBookingData(data: BookingCsvRow[]): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ai/upload-all-booking-data`, data);
  }

  /** NEW: POST /ai/add-booking-data (append) */
  addBookingData(data: BookingCsvRow[]): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ai/add-booking-data`, data);
  }

  /** NEW: POST /ai/booking/export-training-data */
  exportBookingTrainingData(): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ai/booking/export-training-data`, {});
  }

  /** NEW: POST /ai/booking/merge-and-train */
  mergeAndTrainBooking(): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ai/booking/merge-and-train`, {});
  }

/** POST /ai/occupancy/export-training-data */
exportOccupancyTrainingData(): Observable<any> {
  return this.http.post(`${this.BASE_URL}/ai/occupancy/export-training-data`, {});
}

/** POST /ai/occupancy/merge-and-train */
mergeAndTrainOccupancy(): Observable<any> {
  return this.http.post(`${this.BASE_URL}/ai/occupancy/merge-and-train`, {});
}
  /** NEW: POST /ai/predict-services */

  updateFacilitiesForRoomType(
    roomTypeCode: string,
    codes: string[],
  ): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/FacilityOfRoomType/update-facility?roomTypeCode=${roomTypeCode}`,
      codes,
    );
  }

  // Xóa tất cả FacilityOfRoomType theo RoomTypeCode
  deleteFacilityOfRoomTypeByRoomTypeCode(
    roomTypeCode: string,
  ): Observable<any> {
    return this.http.delete(
      `${this.BASE_URL}/FacilityOfRoomType/delete-by-roomtype/${roomTypeCode}`,
    );
  }
  // Image
  uploadImage(file: File, ownerCode: string): Observable<any> {
    const formData = new FormData();
    formData.append("file", file);
    return this.http.post(
      `${this.BASE_URL}/Image/upload?ownerCode=${ownerCode}`,
      formData,
    );
  }

  deleteImage(imageCode: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Image/${imageCode}`);
  }

  searchImage(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Image/search`, { params });
  }

  deleteImageByUrl(imageUrl: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Image/by-url`, {
      params: { imageUrl },
    });
  }

  // PriceCategory
  createPriceCategory(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/PriceCategory`, data);
  }

  updatePriceCategory(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/PriceCategory/${code}`, data);
  }

  deletePriceCategory(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/PriceCategory/${code}`);
  }

  searchPriceCategory(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/PriceCategory/search`, { params });
  }

  // PriceCategoryOfRoomType
  createPriceCategoryOfRoomType(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/PriceCategoryOfRoomType`, data);
  }

  updatePriceCategoryOfRoomType(code: string, data: any): Observable<any> {
    return this.http.put(
      `${this.BASE_URL}/PriceCategoryOfRoomType/${code}`,
      data,
    );
  }

  deletePriceCategoryOfRoomType(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/PriceCategoryOfRoomType/${code}`);
  }

  searchPriceCategoryOfRoomType(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/PriceCategoryOfRoomType/search`, {
      params,
    });
  }

  updatePriceCategoryCodesForRoomType(
    roomTypeCode: string,
    codes: string[],
  ): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/PriceCategoryOfRoomType/update-category?roomTypeCode=${roomTypeCode}`,
      codes,
    );
  }

  // PriceList
  createPriceList(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/PriceList`, data);
  }

  updatePriceList(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/PriceList/${code}`, data);
  }

  deletePriceList(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/PriceList/${code}`);
  }

  searchPriceList(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/PriceList/search`, { params });
  }

  // 📌 PriceListDetail
  createPriceListDetail(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/PriceListDetail`, data);
  }

  updatePriceListDetail(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/PriceListDetail/${code}`, data);
  }

  searchPriceListDetail(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/PriceListDetail/search`, { params });
  }
  deletePriceListDetail(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/PriceListDetail/${code}`);
  }
  // 📌 Room
  createRoom(data: any, areaCode: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Room?areaCode=${areaCode}`, data);
  }

  updateRoom(code: string, data: any, areaCode: string): Observable<any> {
    return this.http.put(
      `${this.BASE_URL}/Room/${code}?areaCode=${areaCode}`,
      data,
    );
  }

  searchRoom(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Room/search`, { params });
  }

  deleteRoom(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Room/${code}`);
  }

  getRoomBookings(roomCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Room/${roomCode}/bookings`);
  }
  // 📌 Room - Search Available
  searchAvailableRooms(
    checkIn: string,
    checkOut: string,
    branchCode: string,
    page: number = 1,
    pageSize: number = 10000,
  ): Observable<any> {
    const params = {
      checkIn,
      checkOut,
      branchCode,
      page,
      pageSize,
    };
    return this.http.get(`${this.BASE_URL}/Room/search-available`, { params });
  }
  searchAvailableRoomsV2(
    checkIn: string,
    checkOut: string,
    page: number = 1,
    pageSize: number = 10000,
  ): Observable<any> {
    const params = {
      checkIn,
      checkOut,
      page,
      pageSize,
    };
    return this.http.get(`${this.BASE_URL}/Room/search-available-2`, {
      params,
    });
  }

  // 📌 RoomType
  createRoomType(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/RoomType`, data);
  }

  updateRoomType(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/RoomType/${code}`, data);
  }

  deleteRoomType(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/RoomType/${code}`);
  }

  searchRoomType(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/RoomType/search`, { params });
  }
  searchRoomTypeSummary(params?: any): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      for (const key in params) {
        if (params[key] !== undefined && params[key] !== null) {
          httpParams = httpParams.set(key, params[key]);
        }
      }
    }
    return this.http.get(`${this.BASE_URL}/RoomType/search-summary`, {
      params: httpParams,
    });
  }

  // 📌 RoomTypeFacility
  createRoomTypeFacility(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/RoomTypeFacility`, data);
  }

  updateRoomTypeFacility(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/RoomTypeFacility/${code}`, data);
  }

  deleteRoomTypeFacility(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/RoomTypeFacility/${code}`);
  }

  searchRoomTypeFacility(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/RoomTypeFacility/search`, {
      params,
    });
  }

  // 📌 Suitability
  createSuitability(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Suitability`, data);
  }

  updateSuitability(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/Suitability/${code}`, data);
  }

  deleteSuitability(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Suitability/${code}`);
  }

  searchSuitability(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Suitability/search`, { params });
  }

  // 📌 SuitabilityOfRoomType
  createSuitabilityOfRoomType(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/SuitabilityOfRoomType`, data);
  }

  updateSuitabilityOfRoomType(code: string, data: any): Observable<any> {
    return this.http.put(
      `${this.BASE_URL}/SuitabilityOfRoomType/${code}`,
      data,
    );
  }

  deleteSuitabilityOfRoomType(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/SuitabilityOfRoomType/${code}`);
  }

  searchSuitabilityOfRoomType(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/SuitabilityOfRoomType/search`, {
      params,
    });
  }

  updateSuitabilitiesForRoomType(
    roomTypeCode: string,
    suitabilityCodes: string[],
  ): Observable<any> {
    return this.http.post(
      `${this.BASE_URL}/SuitabilityOfRoomType/update-suitability?roomTypeCode=${roomTypeCode}`,
      suitabilityCodes,
    );
  }

  // 📌 Booking APIs
  createBooking(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Booking`, data);
  }

  updateBooking(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/Booking/${code}`, data);
  }

  deleteBooking(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Booking/${code}`);
  }

  searchBooking(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Booking/search`, { params });
  }

  // 📌 Booking Rating API
  rateBooking(
    bookingCode: string,
    data: { ratingStars: number; ratingComment?: string },
  ): Observable<any> {
    return this.http.put(`${this.BASE_URL}/Booking/rate/${bookingCode}`, data);
  }

  // 📌 Get Ratings by Branch
  getRatingsByBranch(branchCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Booking/rated/${branchCode}`);
  }
  // 📌 Branch APIs
  createBranch(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Branch`, data);
  }

  updateBranch(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/Branch/${code}`, data);
  }

  searchBranch(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Branch/search`, { params });
  }

  // 📌 BranchFacility APIs
  createBranchFacility(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/BranchFacility`, data);
  }

  updateBranchFacility(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/BranchFacility/${code}`, data);
  }

  disableBranchFacility(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/BranchFacility/${code}`);
  }

  searchBranchFacility(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/BranchFacility/search`, { params });
  }

  // 📌 BranchReview APIs
  createBranchReview(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/BranchReview`, data);
  }

  updateBranchReview(id: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/BranchReview/${id}`, data);
  }

  deleteBranchReview(id: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/BranchReview/${id}`);
  }

  searchBranchReview(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/BranchReview/search`, { params });
  }

  // 📌 BranchType APIs
  createBranchType(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/branch-type`, data);
  }

  updateBranchType(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/branch-type/${code}`, data);
  }

  deleteBranchType(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/branch-type/${code}`);
  }

  searchBranchType(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/branch-type/search`, { params });
  }

  // 📌 BranchTypeOfBranch APIs
  createBranchTypeOfBranch(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/branch-type-of-branch`, data);
  }

  updateBranchTypeOfBranch(code: string, data: any): Observable<any> {
    return this.http.put(
      `${this.BASE_URL}/branch-type-of-branch/${code}`,
      data,
    );
  }

  deleteBranchTypeOfBranch(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/branch-type-of-branch/${code}`);
  }

  searchBranchTypeOfBranch(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/branch-type-of-branch/search`, {
      params,
    });
  }

  // 📌 FacilityOfBranch APIs
  createFacilityOfBranch(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/FacilityOfBranch`, data);
  }

  updateFacilityOfBranch(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/FacilityOfBranch/${code}`, data);
  }

  deleteFacilityOfBranch(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/FacilityOfBranch/${code}`);
  }

  searchFacilityOfBranch(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/FacilityOfBranch/search`, {
      params,
    });
  }

  // 📌 GoodsGroup APIs
  createGoodsGroup(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/goods-group`, data);
  }

  updateGoodsGroup(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/goods-group/${code}`, data);
  }

  deleteGoodsGroup(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/goods-group/${code}`);
  }

  searchGoodsGroup(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/goods-group/search`, { params });
  }

  // 📌 Goods APIs
  createGoods(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Goods`, data);
  }

  updateGoods(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/Goods/${code}`, data);
  }

  disableGoods(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Goods/${code}`);
  }

  searchGoods(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Goods/search`, { params });
  }

  // 📌 InvoiceAssetDamage APIs
  createInvoiceAssetDamage(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/InvoiceAssetDamage`, data);
  }

  updateInvoiceAssetDamage(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/InvoiceAssetDamage/${code}`, data);
  }

  deleteInvoiceAssetDamage(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/InvoiceAssetDamage/${code}`);
  }

  searchInvoiceAssetDamage(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/InvoiceAssetDamage/search`, {
      params,
    });
  }
  // 📌 Invoice APIs
  createInvoice(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Invoice`, data);
  }

  updateInvoice(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/Invoice/${code}`, data);
  }

  deleteInvoice(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Invoice/${code}`);
  }

  searchInvoice(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Invoice/search`, { params });
  }
  getInvoiceDetail(code: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Invoice/${code}`);
  }
  // 📌 InvoiceGoods APIs
  createInvoiceGoods(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/InvoiceGoods`, data);
  }

  updateInvoiceGoods(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/InvoiceGoods/${code}`, data);
  }

  deleteInvoiceGoods(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/InvoiceGoods/${code}`);
  }

  searchInvoiceGoods(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/InvoiceGoods/search`, { params });
  }

  getInvoiceGoodsByInvoice(invoiceCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/InvoiceGoods/${invoiceCode}`);
  }

  getInvoiceServicesByBooking(bookingCode: string): Observable<any> {
    return this.http.get(
      `${this.BASE_URL}/InvoiceService/booking/${bookingCode}`,
    );
  }

  getInvoiceAssetDamagesByBooking(bookingCode: string): Observable<any> {
    return this.http.get(
      `${this.BASE_URL}/InvoiceAssetDamage/booking/${bookingCode}`,
    );
  }
  getInvoiceGoodsByBooking(bookingCode: string): Observable<any> {
    return this.http.get(
      `${this.BASE_URL}/InvoiceGoods/booking/${bookingCode}`,
    );
  }
  // 📌 InvoicePayment APIs
  createInvoicePayment(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/InvoicePayment`, data);
  }

  updateInvoicePayment(id: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/InvoicePayment/${id}`, data);
  }

  deleteInvoicePayment(id: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/InvoicePayment/${id}`);
  }

  searchInvoicePayment(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/InvoicePayment/search`, { params });
  }

  createVNPayPayment(invoiceId: string, amount: number): Observable<any> {
    return this.http.get(
      `${this.BASE_URL}/InvoicePayment/create-vnpay-payment`,
      {
        params: { invoiceId, amount },
      },
    );
  }

  processVNPayReturn(params: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/InvoicePayment/vnpay-return`, {
      params,
    });
  }

  // 📌 Service APIs
  createService(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/Service`, data);
  }

  updateService(serviceCode: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/Service/${serviceCode}`, data);
  }

  disableService(serviceCode: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/Service/${serviceCode}`);
  }

  searchService(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/Service/search`, { params });
  }

  // 📌 ServiceGroup APIs
  createServiceGroup(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/service-group`, data);
  }

  updateServiceGroup(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/service-group/${code}`, data);
  }

  deleteServiceGroup(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/service-group/${code}`);
  }

  searchServiceGroup(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/service-group/search`, { params });
  }

  // 📌 InvoiceService APIs
  searchInvoiceServices(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/InvoiceService/search`, { params });
  }

  getInvoiceServices(invoiceCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/InvoiceService/${invoiceCode}`);
  }

  addServiceToInvoice(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/InvoiceService`, data);
  }

  updateInvoiceService(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/InvoiceService/${code}`, data);
  }

  deleteInvoiceService(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/InvoiceService/${code}`);
  }

  // 📌 Customer Request
  getCustomerRequests(bookingCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/CustomerRequest/${bookingCode}`);
  }

  addCustomerRequest(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/CustomerRequest`, data);
  }

  updateCustomerRequest(requestCode: string, data: any): Observable<any> {
    return this.http.put(
      `${this.BASE_URL}/CustomerRequest/${requestCode}`,
      data,
    );
  }

  deleteCustomerRequest(requestCode: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/CustomerRequest/${requestCode}`);
  }

  // 📌 Check-In Of Booking
  getCheckIns(bookingCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/CheckInOfBooking/${bookingCode}`);
  }

  addCheckIn(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/CheckInOfBooking`, data);
  }

  updateCheckIn(checkInId: string, data: any): Observable<any> {
    return this.http.put(
      `${this.BASE_URL}/CheckInOfBooking/${checkInId}`,
      data,
    );
  }

  deleteCheckIn(checkInId: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/CheckInOfBooking/${checkInId}`);
  }

  // 📌 Default Check-In Info
  getDefaultCheckInInfo(customerCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/DefaultCheckInInfo/${customerCode}`);
  }

  addDefaultCheckInInfo(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/DefaultCheckInInfo`, data);
  }

  updateDefaultCheckInInfo(customerCode: string, data: any): Observable<any> {
    return this.http.put(
      `${this.BASE_URL}/DefaultCheckInInfo/${customerCode}`,
      data,
    );
  }

  deleteDefaultCheckInInfo(customerCode: string): Observable<any> {
    return this.http.delete(
      `${this.BASE_URL}/DefaultCheckInInfo/${customerCode}`,
    );
  }
  getAllDefaultCheckInInfos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.BASE_URL}/DefaultCheckInInfo/face-all`);
  }

  getCheckInInfoByFaceDescriptor(descriptor: string): Observable<any> {
    return this.http.get(
      `${this.BASE_URL}/DefaultCheckInInfo/face/${descriptor}`,
    );
  }
  // 📌 Goods Unit
  createGoodsUnit(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/GoodsUnit`, data);
  }

  updateGoodsUnit(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/GoodsUnit/${code}`, data);
  }

  deleteGoodsUnit(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/GoodsUnit/${code}`);
  }

  searchGoodsUnit(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/GoodsUnit/search`, {
      params: httpParams,
    });
  }

  // 📌 Room Creation Request
  getRoomCreationRequests(branchCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/RoomCreationRequest/${branchCode}`);
  }

  addRoomCreationRequest(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/RoomCreationRequest`, data);
  }

  updateRoomCreationRequest(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/RoomCreationRequest/${code}`, data);
  }

  deleteRoomCreationRequest(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/RoomCreationRequest/${code}`);
  }

  // 📌 ServiceUnit APIs
  createServiceUnit(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ServiceUnit`, data);
  }

  updateServiceUnit(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/ServiceUnit/${code}`, data);
  }

  deleteServiceUnit(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/ServiceUnit/${code}`);
  }

  searchServiceUnits(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/ServiceUnit/search`, {
      params: httpParams,
    });
  }

  // 📌 Statistics APIs
  getTotalRoomsBooked(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/statistics/rooms-booked`, {
      params: httpParams,
    });
  }

  getTotalNewCustomers(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/statistics/new_customers`, {
      params: httpParams,
    });
  }

  getRevenueToday(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/statistics/revenue_today`, {
      params: httpParams,
    });
  }

  getRevenueByTime(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/statistics/revenue_by_time`, {
      params: httpParams,
    });
  }

  getBookingSummary(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/statistics/booking_summary`, {
      params: httpParams,
    });
  }

  getCustomersByTime(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/statistics/customers-by-time`, {
      params: httpParams,
    });
  }

  getCustomerCount(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/statistics/customer-count`, {
      params: httpParams,
    });
  }

  getReturningCustomers(params: any): Observable<any> {
    let httpParams = new HttpParams();
    for (let key in params) {
      if (params[key]) httpParams = httpParams.set(key, params[key]);
    }
    return this.http.get(`${this.BASE_URL}/statistics/returning-customers`, {
      params: httpParams,
    });
  }

  // ================= SERVICE OF BRANCH =================

  createServiceOfBranch(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ServiceOfBranch`, data);
  }

  updateServiceOfBranch(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/ServiceOfBranch/${code}`, data);
  }

  deleteServiceOfBranch(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/ServiceOfBranch/${code}`);
  }

  searchServiceOfBranch(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/ServiceOfBranch/search`, { params });
  }

  getServiceOfBranchByBranch(branchCode: string): Observable<any> {
    return this.http.get(
      `${this.BASE_URL}/ServiceOfBranch/by-branch/${branchCode}`,
    );
  }

  bulkSaveServiceOfBranch(list: any[]): Observable<any> {
    return this.http.post(`${this.BASE_URL}/ServiceOfBranch/bulk`, list);
  }
  // ================= GOODS OF BRANCH =================

  createGoodsOfBranch(data: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/GoodsOfBranch`, data);
  }

  updateGoodsOfBranch(code: string, data: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/GoodsOfBranch/${code}`, data);
  }

  deleteGoodsOfBranch(code: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/GoodsOfBranch/${code}`);
  }

  searchGoodsOfBranch(params?: any): Observable<any> {
    return this.http.get(`${this.BASE_URL}/GoodsOfBranch/search`, { params });
  }

  getGoodsOfBranchByBranch(branchCode: string): Observable<any> {
    return this.http.get(
      `${this.BASE_URL}/GoodsOfBranch/by-branch/${branchCode}`,
    );
  }

  bulkSaveGoodsOfBranch(list: any[]): Observable<any> {
    return this.http.post(`${this.BASE_URL}/GoodsOfBranch/bulk`, list);
  }
  // ================= ASSET OF ROOM =================

  getAssetOfRoomByRoomCode(roomCode: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/AssetOfRoom/by-room`, {
      params: { roomCode },
    });
  }

  checkAndAddMissingAssets(roomCode: string): Observable<any> {
    return this.http.post(`${this.BASE_URL}/AssetOfRoom/check-assets`, null, {
      params: { roomCode },
    });
  }

  updateAssetDamageRate(code: string, damageRate: number): Observable<any> {
    return this.http.patch(
      `${this.BASE_URL}/AssetOfRoom/update-damage/${code}`,
      damageRate,
      {
        headers: { "Content-Type": "application/json" },
      },
    );
  }
  updateAssetOfRoom(
    code: string,
    body: { depreciationRate: number; condition: string },
  ): Observable<any> {
    return this.http.patch(`${this.BASE_URL}/AssetOfRoom/update/${code}`, body);
  }
}
