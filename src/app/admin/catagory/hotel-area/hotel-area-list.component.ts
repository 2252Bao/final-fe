import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';
import { PhotelApiService } from '../../../services/photels-api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-hotel-area-list',
  templateUrl: './hotel-area-list.component.html',
})
export class HotelAreaListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedArea: any = null;
  listAdd: any[] = [];
  listEdit: any[] = [];
  isLoading = false;
  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  filterParams: any = {};
  sortField = '';
  sortDirection = '';

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }
  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  constructor(private toastrService: NbToastrService, private sanitizer: DomSanitizer, private apiService: PhotelApiService) {}

  ngOnInit(): void {
    this.loadAreas();
    this.source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        const filter = change.filter.filters.reduce((acc, curr) => { acc[curr.field] = curr.search; return acc; }, {});
        this.filterParams = filter;
        this.currentPage = 1;
        this.loadAreas();
      }
      if (change.action === 'sort') {
        const sort = change.sort?.[0];
        if (sort) {
          this.sortField = this.mapFieldForSort(sort.field);
          this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
          this.loadAreas();
        }
      }
    });
  }

mapFieldForSort(field: string): string {
  switch (field) {
    case 'id': return 'AreaCode';
    case 'name': return 'AreaName';
    case 'note': return 'Note';
    case 'isActive': return 'Active';  // 🔥 Thêm dòng này
    default: return 'DateCreate';
  }
}

  loadAreas() {
    this.isLoading = true;
    const params: any = { page: this.currentPage, pageSize: this.pageSize };
    if (this.filterParams.id) params.AreaCode = this.filterParams.id;
    if (this.filterParams.name) params.AreaName = this.filterParams.name;
    if (this.filterParams.note) params.Note = this.filterParams.note;
    if (this.filterParams.isActive !== undefined) params.Active = this.filterParams.isActive;
    if (this.sortField) { params.SortBy = this.sortField; params.SortDesc = this.sortDirection === 'desc'; }

    this.apiService.searchArea(params).subscribe({
      next: res => {
        const areas = res?.data?.map((item: any) => ({
          id: item.areaCode,
          name: item.areaName,
          note: item.note,
          isActive: item.active,
          inspected: item.inspected,
          createUserCode: item.createUserCode,
          dateCreate: item.dateCreate,
        })) || [];
        this.totalItems = res?.totalItems || areas.length;
        this.source.load(areas);
        this.isLoading = false;
      },
      error: err => { this.toastrService.danger('Lỗi khi tải dữ liệu!', 'Thất bại'); console.error(err); this.isLoading = false; }
    });
  }

  onSelect(event: any) {
    this.selectedArea = event?.data || null;
  }

  async saveArea() {
    if (this.listAdd.length === 0 && this.listEdit.length === 0) {
      this.toastrService.warning('Không có khu vực nào để lưu!', 'Thông báo'); return;
    }

    const listAddIds = this.listAdd.map(item => item.id);
    const listEditIds = this.listEdit.map(item => item.areaCode);
    const allIds = [...listAddIds, ...listEditIds];

    const confirmMsg = `Bạn có chắc chắn muốn lưu các khu vực sau?<br><b>${allIds.join(', ')}</b>`;
    const result = await Swal.fire({ title: 'Xác nhận lưu dữ liệu', html: confirmMsg, icon: 'warning', showCancelButton: true, confirmButtonText: 'Đồng ý', cancelButtonText: 'Hủy' });
    if (!result.isConfirmed) { this.toastrService.info('Đã hủy lưu dữ liệu!', 'Thông báo'); return; }

    this.isLoading = true;
    const now = new Date();

    const createCalls = this.listAdd.map(item => this.apiService.createArea({
      areaCode: item.id,
      areaName: item.name,
      note: item.note || '',
      active: item.isActive,
      inspected: 'A',
      createUserCode: 'admin',
      modifyUserCode: 'admin',
      dateCreate: now,
      dateModify: now,
    }).toPromise());

const updateCalls = this.listEdit.map(item => this.apiService.updateArea(item.areaCode, {
  areaCode: item.areaCode,   // Không đổi mã
  areaName: item.name || item.areaName,   // Giữ tên cũ nếu không sửa
  note: item.note ?? item.note,           // Giữ note cũ nếu không sửa
  active: item.isActive ?? item.active,   // Giữ trạng thái cũ nếu không sửa
  inspected: item.inspected ?? 'A',       // Giữ inspected cũ hoặc mặc định 'A'
  createUserCode: item.createUserCode,    // Không đổi
  dateCreate: item.dateCreate,            // Không đổi
  modifyUserCode: 'admin',                // Người chỉnh sửa
  dateModify: now,                        // Cập nhật thời gian
}).toPromise());


    Promise.all([...createCalls, ...updateCalls])
      .then(() => { this.toastrService.success('Đã lưu khu vực thành công!', 'Thành công'); this.listAdd = []; this.listEdit = []; this.loadAreas(); })
      .catch(err => { this.toastrService.danger('Lỗi khi lưu dữ liệu!', 'Thất bại'); console.error(err); })
      .finally(() => { this.isLoading = false; });
  }

  onCreateConfirm(event: any) {
    if (!event.newData.name) { this.toastrService.warning('Vui lòng nhập tên khu vực!', 'Thông báo'); event.confirm.reject(); return; }
    const now = new Date();
    const generatedCode = `AR${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}${String(now.getSeconds()).padStart(2,'0')}`;
    const newItem = { id: generatedCode, name: event.newData.name, note: event.newData.note, isActive: true, inspected: 'A', createUserCode: 'admin', dateCreate: now };
    this.listAdd.push(newItem); event.confirm.resolve(newItem);
  }

  onSaveConfirm(event: any) {
    if (!event.newData.name) { this.toastrService.warning('Vui lòng nhập tên khu vực!', 'Thông báo'); event.confirm.reject(); return; }
    const updatedItem = { ...event.newData, areaCode: event.data.id, createUserCode: event.data.createUserCode, dateCreate: event.data.dateCreate, inspected: 'A', isActive: event.newData.isActive === true || event.newData.isActive === 'true' };
    const indexInAdd = this.listAdd.findIndex(item => item.id === updatedItem.areaCode);
    if (indexInAdd !== -1) this.listAdd[indexInAdd] = updatedItem; else { const indexInEdit = this.listEdit.findIndex(item => item.id === updatedItem.areaCode); if (indexInEdit !== -1) this.listEdit[indexInEdit] = updatedItem; else this.listEdit.push(updatedItem); }
    event.confirm.resolve(updatedItem);
  }

  onChangePerPage(value: number) { this.pageSize = value; this.currentPage = 1; this.loadAreas(); }
  onChangePage(page: number) { this.currentPage = page; this.loadAreas(); }
  prevPage() { if (this.currentPage > 1) { this.currentPage--; this.loadAreas(); } }
  nextPage() { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadAreas(); } }

  settings = { actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
   add: { addButtonContent: '<i class="nb-plus"></i>', createButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmCreate: true },
    edit: { editButtonContent: '<i class="nb-edit"></i>', saveButtonContent: '<i class="nb-checkmark"></i>', cancelButtonContent: '<i class="nb-close"></i>', confirmSave: true }, 
    pager: { display: false }, columns: {
       id: { title: 'Mã khu vực', type: 'string', editable: false ,addable: false}, 
       name: { title: 'Tên khu vực *', type: 'string' }, note: { title: 'Ghi chú', type: 'string' },
        isActive: {
      title: 'Trạng thái hoạt động'
      ,addable: false,
      type: 'html',
      filter: {
        type: 'list',
        config: {
          selectText: 'Tất cả',
          list: [{ value: true, title: 'Hoạt động' }, { value: false, title: 'Ngừng hoạt động' }]
        }
      },
      editor: {   // 🔥 Thêm editor cho add/edit
        type: 'list',
        config: {
          selectText: 'Chọn trạng thái',
          list: [
            { value: true, title: 'Hoạt động' },
            { value: false, title: 'Ngừng hoạt động' }
          ]
        }
      },
      valuePrepareFunction: (value: boolean) => {
        const label = value ? 'Hoạt động' : 'Ngừng hoạt động';
        const color = value ? '#4caf50' : '#f44336';
        return this.sanitizer.bypassSecurityTrustHtml(
          `<div style="background:${color};color:white;padding:6px 12px;border-radius:6px;text-align:center;">${label}</div>`
        );
      },
        sanitize: false } } };
}
