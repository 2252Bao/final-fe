import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbToastrService } from '@nebular/theme';
import { DomSanitizer } from '@angular/platform-browser';
import { PhotelApiService } from '../../../services/photels-api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'ngx-branch-facility',
  templateUrl: './branch-facility.component.html',
})
export class BranchFacilityComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedFacility: any = null;
  listAdd: any[] = [];
  listEdit: any[] = [];
  isLoading = false;
  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  sortField = 'DateCreate';
  sortDirection = 'desc';
  filterParams: any = {};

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

  ngOnInit(): void {
    this.loadFacilities();
    this.source.onChanged().subscribe(change => {
      if (change.action === 'filter') {
        this.filterParams = {};
        change.filter.filters.forEach(f => this.filterParams[f.field] = f.search);
        this.currentPage = 1;
        this.loadFacilities();
      }

      if (change.action === 'sort') {
        const sort = change.sort?.[0];
        if (sort) {
          this.sortField = this.mapFieldForSort(sort.field);
          this.sortDirection = sort.direction === 'desc' ? 'desc' : 'asc';
          this.loadFacilities();
        }
      }
    });
  }

  mapFieldForSort(field: string): string {
    switch (field) {
      case 'id': return 'BranchFacilityCode';
      case 'name': return 'BranchFacilityName';
      case 'note': return 'Note';
      case 'isActive': return 'Active';
      default: return 'DateCreate';
    }
  }

  loadFacilities() {
    this.isLoading = true;
    const params = {
      page: this.currentPage,
      pageSize: this.pageSize,
      SortBy: this.sortField,
      SortDesc: this.sortDirection === 'desc',
      ...this.filterParams,
    };

    this.apiService.searchBranchFacility(params).subscribe({
      next: res => {
        const data = res?.data?.map((item: any) => ({
          id: item.branchFacilityCode,
          name: item.branchFacilityName,
          note: item.note,
          isActive: item.active,
          createUserCode: item.createUserCode,
          dateCreate: item.dateCreate,
        })) || [];

        this.totalItems = res?.totalItems || data.length;
        this.source.load(data);
        this.isLoading = false;
      },
      error: err => {
        this.toastrService.danger('Lỗi khi tải dữ liệu!', 'Thất bại');
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  onSelect(event: any) {
    this.selectedFacility = event?.data || null;
  }

  async saveBranchFacility() {
    if (this.listAdd.length === 0 && this.listEdit.length === 0) {
      this.toastrService.warning('Không có dữ liệu cần lưu!', 'Thông báo');
      return;
    }

    const ids = [...this.listAdd.map(x => x.id), ...this.listEdit.map(x => x.branchFacilityCode)];
    const result = await Swal.fire({
      title: 'Xác nhận lưu',
      html: `Bạn có chắc chắn muốn lưu các tiện ích sau?<br><b>${ids.join(', ')}</b>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy',
    });

    if (!result.isConfirmed) return;

    const now = new Date().toISOString();

    const createCalls = this.listAdd.map(item =>
      this.apiService.createBranchFacility({
        branchFacilityCode: item.id,
        branchFacilityName: item.name,
        note: item.note || '',
        active: item.isActive,
        createUserCode: 'admin',
        modifyUserCode: 'admin',
        dateCreate: now,
        dateModify: now,
      }).toPromise()
    );

    const updateCalls = this.listEdit.map(item =>
      this.apiService.updateBranchFacility(item.branchFacilityCode, {
        branchFacilityCode: item.branchFacilityCode,
        branchFacilityName: item.name,
        note: item.note || '',
        active: item.isActive,
        createUserCode: item.createUserCode,
        modifyUserCode: 'admin',
        dateCreate: item.dateCreate,
        dateModify: now,
      }).toPromise()
    );

    Promise.all([...createCalls, ...updateCalls])
      .then(() => {
        this.toastrService.success('Đã lưu tiện ích thành công!', 'Thành công');
        this.listAdd = [];
        this.listEdit = [];
        this.loadFacilities();
      })
      .catch(err => {
        this.toastrService.danger('Lỗi khi lưu dữ liệu!', 'Thất bại');
        console.error(err);
      })
      .finally(() => this.isLoading = false);
  }

  onCreateConfirm(event: any) {
    if (!event.newData.name) {
      this.toastrService.warning('Vui lòng nhập Tên tiện ích!', 'Thông báo');
      event.confirm.reject();
      return;
    }

    const now = new Date();
    const id = `BFC${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
    const newItem = {
      id,
      name: event.newData.name,
      note: event.newData.note,
      isActive: true,
      createUserCode: 'admin',
      dateCreate: now.toISOString(),
    };
    this.listAdd.push(newItem);
    event.confirm.resolve(newItem);
  }

  onSaveConfirm(event: any) {
    const updated = {
      ...event.newData,
      branchFacilityCode: event.data.id,
      createUserCode: event.data.createUserCode,
      dateCreate: event.data.dateCreate,
      isActive: event.newData.isActive === true || event.newData.isActive === 'true',
    };

    const idx = this.listAdd.findIndex(x => x.id === updated.branchFacilityCode);
    if (idx !== -1) this.listAdd[idx] = updated;
    else {
      const idxEdit = this.listEdit.findIndex(x => x.branchFacilityCode === updated.branchFacilityCode);
      if (idxEdit !== -1) this.listEdit[idxEdit] = updated;
      else this.listEdit.push(updated);
    }

    event.confirm.resolve(updated);
  }

  onChangePerPage(val: number) {
    this.pageSize = val;
    this.currentPage = 1;
    this.loadFacilities();
  }

  onChangePage(page: number) {
    this.currentPage = page;
    this.loadFacilities();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadFacilities();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadFacilities();
    }
  }

  settings = {
    actions: { add: true, edit: true, delete: false, position: 'right', columnTitle: 'Hành động' },
    add: {
      addButtonContent: '<i class="nb-plus"></i>',
      createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
      confirmCreate: true,
    },
    edit: {
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
      confirmSave: true,
    },
    pager: { display: false },
    columns: {
      id: { title: 'Mã tiện ích', type: 'string', editable: false, addable: false },
      name: { title: 'Tên tiện ích *', type: 'string', filter: true },
      note: { title: 'Ghi chú', type: 'string', filter: true },
      isActive: {
        title: 'Trạng thái hoạt động',
        type: 'html',
        addable: false,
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
          type: 'list',
          config: {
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
        sanitize: false
      }
    }
  };
}
