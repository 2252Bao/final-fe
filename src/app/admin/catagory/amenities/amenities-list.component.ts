import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';
import { PhotelApiService } from '../../../services/photels-api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-amenities-list',
  templateUrl: './amenities-list.component.html',
  styleUrls: ['./amenities-list.component.scss'],
})
export class AmenitiesListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedAmenity: any = null;
  listAdd: any[] = [];
  listEdit: any[] = [];
  isLoading = false;

  pageSize: number = 10;
  currentPage: number = 1;
  totalItems: number = 0;

  filterParams: any = {};
  sortField: string = '';
  sortDirection: string = '';

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }
  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  constructor(
    private toastrService: NbToastrService,
    private sanitizer: DomSanitizer,
    private apiService: PhotelApiService
  ) {}
mapFieldForSort(field: string): string {
  switch (field) {
    case 'id': return 'RoomTypeFacilityCode';
    case 'name': return 'RoomTypeFacilityName';
    case 'note': return 'Note';
    case 'dateCreate': return 'DateCreate';
    default: return 'DateCreate';
  }
}

  ngOnInit(): void {
    this.loadAmenities();

    this.source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        const filter = change.filter.filters.reduce((acc, curr) => {
          acc[curr.field] = curr.search;
          return acc;
        }, {});
        this.filterParams = filter;
        this.currentPage = 1;
        this.loadAmenities();
      }

      if (change.action === 'sort') {
  const sort = change.sort?.[0];
  if (sort) {
    this.sortField = this.mapFieldForSort(sort.field);
    this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
    this.loadAmenities();
  }
}

    });
  }

  loadAmenities() {
    this.isLoading = true;
    const params: any = { page: this.currentPage, pageSize: this.pageSize };
    if (this.filterParams.id) params.RoomTypeFacilityCode = this.filterParams.id;
    if (this.filterParams.name) params.RoomTypeFacilityName = this.filterParams.name;
    if (this.filterParams.note) params.Note = this.filterParams.note;
    if (this.filterParams.isActive !== undefined && this.filterParams.isActive !== '') {
      params.Active = this.filterParams.isActive;
    }
    // if (this.sortField) {
    //   params.SortField = this.sortField;
    //   params.SortDirection = this.sortDirection;
    // }
if (this.sortField) {
    params.SortBy = this.sortField;
params.SortDesc = this.sortDirection === 'desc';
}

    this.apiService.searchRoomTypeFacility(params).subscribe({
      next: (res: any) => {
        const amenities = res?.data?.map((item: any) => ({
          id: item.roomTypeFacilityCode,
          name: item.roomTypeFacilityName,
          note: item.note,
          isActive: item.active,
          inspected: item.inspected,
          createUserCode: item.createUserCode,
          dateCreate: item.dateCreate,
        })) || [];
        this.totalItems = res?.totalItems || amenities.length;
        this.source.load(amenities);
        this.isLoading = false;
      },
      error: (err) => {
        this.toastrService.danger('Lỗi khi tải dữ liệu!', 'Thất bại');
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  onAmenitySelect(event: any) {
    this.selectedAmenity = event?.data || null;
  }

  async saveAmenities() {
    if (this.listAdd.length === 0 && this.listEdit.length === 0) {
      this.toastrService.warning('Không có tiện nghi nào cần lưu!', 'Thông báo');
      return;
    }

    const missingName = this.listAdd.filter(item => !item.name).map(item => item.id)
      .concat(this.listEdit.filter(item => !item.name).map(item => item.roomTypeFacilityCode));
    if (missingName.length > 0) {
      this.toastrService.warning(`Thiếu tên tiện nghi ở dòng: ${missingName.join(', ')}`, 'Thông báo');
      return;
    }
  const listAddIds = this.listAdd.map(item => item.id);
  const listEditIds = this.listEdit.map(item => item.roomTypeFacilityCode);
  const allIds = [...listAddIds, ...listEditIds];
     const confirmMsg = `Bạn có chắc chắn muốn lưu các tiện nghi sau?<br><b>${allIds.join(', ')}</b>`;

  const result = await Swal.fire({
    title: 'Xác nhận lưu dữ liệu',
    html: confirmMsg,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Hủy',
  });

  if (!result.isConfirmed) {
    this.toastrService.info('Đã hủy lưu dữ liệu!', 'Thông báo');
    return;
  }

    this.isLoading = true;
    const now = new Date();

    const createCalls = this.listAdd.map(item =>
      this.apiService.createRoomTypeFacility({
        roomTypeFacilityCode: item.id,
        roomTypeFacilityName: item.name,
        active: item.isActive,
        inspected: 'a',
        createUserCode: 'admin',
        modifyUserCode: 'admin',
        dateCreate: now,
        dateModify: now,
        note: item.note || '',
        reason: '',
        changeDetail: '',
      }).toPromise()
    );

    const updateCalls = this.listEdit.map(item =>
      this.apiService.updateRoomTypeFacility(item.roomTypeFacilityCode, {
        roomTypeFacilityCode: item.roomTypeFacilityCode,
        roomTypeFacilityName: item.name,
        active: item.isActive,
        inspected: item.inspected,
        createUserCode: item.createUserCode,
        dateCreate: item.dateCreate,
        modifyUserCode: 'admin',
        dateModify: now,
        note: item.note || '',
        reason: '',
        changeDetail: '',
      }).toPromise()
    );

    Promise.all([...createCalls, ...updateCalls])
      .then(() => {
        this.toastrService.success('Đã lưu dữ liệu thành công!', 'Thành công');
        this.listAdd = [];
        this.listEdit = [];
        this.loadAmenities();
      })
      .catch(err => {
        this.toastrService.danger('Lỗi khi lưu dữ liệu!', 'Thất bại');
        console.error(err);
      })
      .finally(() => {
        this.isLoading = false;
      });
  }

  onCreateConfirm(event: any) {
    if (!event.newData.name) {
      this.toastrService.warning('Vui lòng nhập tên tiện nghi!', 'Thông báo');
      event.confirm.reject();
      return;
    }

    const now = new Date();
    const generatedCode = `RTF${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    const newItem = {
      id: generatedCode,
      name: event.newData.name,
      note: event.newData.note,
      isActive: true,
      inspected: 'a',
      createUserCode: 'admin',
      dateCreate: now,
    };
    this.listAdd.push(newItem);
    event.confirm.resolve(newItem);
  }

  onSaveConfirm(event: any) {
    if (!event.newData.name) {
      this.toastrService.warning('Vui lòng nhập tên tiện nghi!', 'Thông báo');
      event.confirm.reject();
      return;
    }

    const updatedItem = {
      ...event.newData,
      roomTypeFacilityCode: event.data.id,
      createUserCode: event.data.createUserCode,
      dateCreate: event.data.dateCreate,
      inspected: 'a',
      isActive: event.newData.isActive === true || event.newData.isActive === 'true'
    };
    const indexInAdd = this.listAdd.findIndex(item => item.id === updatedItem.roomTypeFacilityCode);
    if (indexInAdd !== -1) this.listAdd[indexInAdd] = updatedItem;
    else {
      const indexInEdit = this.listEdit.findIndex(item => item.id === updatedItem.roomTypeFacilityCode);
      if (indexInEdit !== -1) this.listEdit[indexInEdit] = updatedItem;
      else this.listEdit.push(updatedItem);
    }
    event.confirm.resolve(updatedItem);
  }

  onChangePerPage(value: number) {
    this.pageSize = value;
    this.currentPage = 1;
    this.loadAmenities();
  }

  onChangePage(page: number) {
    this.currentPage = page;
    this.loadAmenities();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadAmenities();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadAmenities();
    }
  }

  settings = {
    actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
    add: {
      addButtonContent: '<i class="nb-plus"></i>', createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>', confirmCreate: true,
    },
    edit: {
      editButtonContent: '<i class="nb-edit"></i>', saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>', confirmSave: true,
    },
    pager: { display: false },
    columns: {
      id: { title: 'Mã tiện nghi', type: 'string', editable: false, addable: false },
      name: { title: 'Tên tiện nghi *', type: 'string' },  // 🔥 Thêm dấu *
      note: { title: 'Ghi chú', type: 'string' },
      isActive: {
        addable: false,
        title: 'Trạng thái hoạt động',
        type: 'html',
        filter: {
          type: 'list',
          config: {
            selectText: 'Tất cả',
            list: [
              { value: true, title: 'Hoạt động' },
              { value: false, title: 'Ngừng hoạt động' }
            ]
          }
        },
        editor: {
          type: 'list', config: {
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
        sanitize: false,
      },
    },
  };
}
