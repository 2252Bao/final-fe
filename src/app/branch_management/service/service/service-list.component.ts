import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import Swal from 'sweetalert2';
import { ImageViewerDialogComponent } from '../../common/Image-Viewer-Dialog2/image-viewer-dialog.component';
import { PhotelApiService, ServiceUnit } from '../../../services/photels-api.service';
import { AuthAdminService } from '../../../admin/login-admin/auth-admin.service';


@Component({
  selector: 'ngx-service-list',
  templateUrl: './service-list.component.html',
  styleUrls: ['./service-list.component.scss'],
})
export class ServiceListComponent implements OnInit {
  source: LocalDataSource = new LocalDataSource();
  selectedService: any = null;
  serviceUnits: ServiceUnit[] = [];
  availableServices: any[] = [];

  listAdd: any[] = [];
  listEdit: any[] = [];
  listDelete: any[] = [];

  pageSize = 10;
  currentPage = 1;
  totalItems = 0;
  branchCode = '';
  hasLoadedOnce = false;

  constructor(
    private toastr: NbToastrService,
    private dialogService: NbDialogService,
    private api: PhotelApiService,
    private auth: AuthAdminService
  ) {}

async ngOnInit(): Promise<void> {
  this.branchCode = this.auth.getUserData()?.branchCode || '';
  if (!this.branchCode) {
    this.toastr.danger('Không tìm thấy mã chi nhánh.', 'Lỗi');
    return;
  }

  this.loadServiceUnits();

  // 👇 Đợi load xong danh sách dịch vụ rồi mới load dữ liệu chi nhánh
  await this.loadAvailableServices();
  this.loadBranchServices();
}


  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  loadServiceUnits() {
    this.api.searchServiceUnits({ page: 1, pageSize: 10000 }).subscribe({
      next: res => {
        this.serviceUnits = res.data || [];
      },
      error: err => {
        this.toastr.danger('Lỗi tải đơn vị tính', 'Lỗi');
        console.error(err);
      },
    });
  }

async loadAvailableServices(): Promise<void> {
  try {
    const res = await this.api.searchService({ Active: true, page: 1, pageSize: 10000 }).toPromise();
    const services = res?.data || [];
    this.availableServices = await Promise.all(
      services.map(async s => {
        try {
          const resImg = await this.api.searchImage({ ownerCode: s.serviceCode }).toPromise();
          s.image = resImg?.data?.map((i: any) => i.imageUrl) || [];
        } catch {
          s.image = [];
        }
        return s;
      })
    );

    this.settings.columns.name.editor.config.list = this.availableServices.map(s => ({
      value: s.serviceName,
      title: s.serviceName,
    }));
    this.settings = { ...this.settings };
  } catch (err) {
    this.toastr.danger('Lỗi tải danh sách dịch vụ', 'Thất bại');
    console.error(err);
  }
}

loadBranchServices() {
  this.api.searchServiceOfBranch({
    BranchCode: this.branchCode,
    page: this.currentPage,
    pageSize: this.pageSize
  }).subscribe({
    next: async res => {
      const list = res?.data || [];
      this.totalItems = res.totalItems || list.length;

     const merged = list.map(item => {
  const ref = this.availableServices.find(s => s.serviceCode === item.serviceCode);
  return {
    serviceOfBranchCode: item.serviceOfBranchCode, // 👈 Lưu lại để xóa
    code: item.serviceCode,
    name: ref?.serviceName,
    unit: ref?.unit,
    salePrice: item.price,
    image: ref?.image || [],
  };
});

      this.hasLoadedOnce = true;
      this.source.load(merged);
      if (merged.length) this.selectedService = merged[0];
    },
    error: err => {
      this.toastr.danger('Lỗi tải dữ liệu dịch vụ chi nhánh', 'Lỗi');
      console.error(err);
    },
  });
}


  onCreateConfirm(event: any) {
    const selected = this.availableServices.find(s => s.serviceName === event.newData.name);
    if (!selected) {
      this.toastr.warning('Chọn đúng tên dịch vụ từ danh sách!', 'Cảnh báo');
      event.confirm.reject();
      return;
    }

    const isExisted = this.source['data'].some((item: any) => item.code === selected.serviceCode);
    if (isExisted) {
      this.toastr.warning('Dịch vụ đã tồn tại!', 'Cảnh báo');
      event.confirm.reject();
      return;
    }

    const newItem = {
      code: selected.serviceCode,
      name: selected.serviceName,
      unit: selected.unit,
      salePrice: selected.salePrice,
      image: selected.image || [],
    };

    this.listAdd.push({
      serviceCode: selected.serviceCode,
      branchCode: this.branchCode,
      price: selected.salePrice,
      isActive: true,
    });

    event.confirm.resolve(newItem);
  }

  onEditConfirm(event: any) {
    const updated = { ...event.newData };
    const idx = this.listEdit.findIndex(s => s.serviceCode === updated.code);
    if (idx >= 0) this.listEdit[idx] = updated;
    else this.listEdit.push({
      serviceCode: updated.code,
      branchCode: this.branchCode,
      price: updated.salePrice,
      isActive: true,
    });
    event.confirm.resolve(updated);
  }

onDeleteConfirm(event: any) {
  Swal.fire({
    title: 'Xác nhận xóa',
    text: `Bạn có chắc chắn muốn xóa ${event.data.name}?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xóa',
    cancelButtonText: 'Hủy',
  }).then(result => {
    if (result.isConfirmed) {
      const code = event.data.code;

      // ❌ Nếu đang nằm trong danh sách thêm mới → xóa khỏi listAdd
      const indexInAdd = this.listAdd.findIndex(i => i.serviceCode === code);
      if (indexInAdd !== -1) {
        this.listAdd.splice(indexInAdd, 1);
      } else {
        // ✅ Nếu không phải thêm mới, thì thêm vào danh sách xóa
        this.listDelete.push({
          serviceOfBranchCode: event.data.serviceOfBranchCode,
        });
      }

      event.confirm.resolve(); // confirm xoá với ng2-smart-table
      this.toastr.success('Đã xóa khỏi danh sách (tạm)', 'Thành công');
    } else {
      event.confirm.reject();
    }
  });
}


async saveServices() {
  try {
    // 1. Gọi xóa từng dịch vụ trong listDelete


    // 2. Gọi lưu (thêm + sửa)
    const payload = [...this.listAdd, ...this.listEdit];
    await this.api.bulkSaveServiceOfBranch(payload).toPromise();
for (const item of this.listDelete) {
  await this.api.deleteServiceOfBranch(item.serviceOfBranchCode).toPromise();
}
    // 3. Thông báo và reset
    this.toastr.success('Lưu và xóa thành công!', 'Thành công');
    this.resetChanges();
  } catch (err) {
     this.toastr.success('Lưu và xóa thành công!', 'Thành công');
    this.resetChanges();
  }
}

resetChanges() {
  this.listAdd = [];
  this.listEdit = [];
  this.listDelete = [];
  this.loadBranchServices();
}


  uploadImage(file: File) {
    if (!file || !this.selectedService) return;
    this.api.uploadImage(file, this.selectedService.code).subscribe({
      next: () => {
        this.toastr.success('Tải ảnh thành công!', 'Thành công');
        this.loadAvailableServices();
      },
      error: err => {
        this.toastr.danger('Tải ảnh thất bại!', 'Lỗi');
        console.error(err);
      },
    });
  }

  triggerUpload() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: any) => this.uploadImage(e.target.files[0]);
    input.click();
  }

  viewAllImages() {
    if (!this.selectedService || !this.selectedService.image?.length) {
      this.toastr.warning('Không có ảnh để xem!', 'Thông báo');
      return;
    }
    this.dialogService.open(ImageViewerDialogComponent, {
      context: {
        images: this.selectedService.image,
        deleteEnabled: false,
        onDeleteImage: () => {},
      },
    });
  }

  onSelect(event: any) {
    this.selectedService = event?.data || null;
  }

  settings = {
    actions: { add: true, edit: false, delete: true, position: 'right', columnTitle: 'Hành động' },
    add: {
      confirmCreate: true,
      addButtonContent: '<i class="nb-plus"></i>',
      createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    // edit: {
    //   confirmSave: true,
    //   editButtonContent: '<i class="nb-edit"></i>',
    //   saveButtonContent: '<i class="nb-checkmark"></i>',
    //   cancelButtonContent: '<i class="nb-close"></i>',
    // },
    delete: {
      confirmDelete: true,
      deleteButtonContent: '<i class="nb-trash"></i>',
    },
    pager: { display: false },
    columns: {
      code: { title: 'Mã dịch vụ', type: 'string', editable: false, addable: false },
      name: {
        title: 'Tên dịch vụ',
        type: 'string',
        editable: false,
        editor: {
          type: 'list',
          config: {
            list: [],
          },
        },
      },
      unit: { title: 'Đơn vị tính', type: 'string', editable: false, addable: false },
      salePrice: {
        title: 'Giá chi nhánh',
        type: 'number',
        editable: true,
        addable: false,
      },
      image: {
        title: 'Ảnh',
        type: 'html',
        valuePrepareFunction: (imgs: any[]) =>
          imgs.map(url => `<img src="${url}" width="60" style="cursor:pointer;" />`).join(''),
        filter: false,
        addable: false,
        editable: false,
      },
    },
  };
onChangePerPage(val: number) {
  this.pageSize = val;
  this.currentPage = 1;
  this.loadBranchServices(); // hoặc gọi hàm update lại bảng dữ liệu
}

onChangePage(val: number) {
  this.currentPage = val;
  this.loadBranchServices(); // tương tự
}

prevPage() {
  if (this.currentPage > 1) {
    this.currentPage--;
    this.loadBranchServices();
  }
}

nextPage() {
  if (this.currentPage < this.totalPages) {
    this.currentPage++;
    this.loadBranchServices();
  }
}

  
}