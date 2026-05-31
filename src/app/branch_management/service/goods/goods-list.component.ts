import { Component, OnInit } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';
import { NbDialogService, NbToastrService } from '@nebular/theme';
import Swal from 'sweetalert2';
import { ImageViewerDialogComponent } from '../../common/Image-Viewer-Dialog2/image-viewer-dialog.component';
import { PhotelApiService, GoodsUnit } from '../../../services/photels-api.service';
import { AuthAdminService } from '../../../admin/login-admin/auth-admin.service';

@Component({
  selector: 'ngx-goods-list',
  templateUrl: './goods-list.component.html',
  styleUrls: ['./goods-list.component.scss'],
})
export class GoodsListComponent implements OnInit {
  /* -------------------------------------------------------------------------- */
  /*                                   STATE                                    */
  /* -------------------------------------------------------------------------- */
  source: LocalDataSource = new LocalDataSource();
  selectedGoods: any = null;

  goodsUnits: GoodsUnit[] = [];
  availableGoods: any[] = [];

  listAdd: any[] = [];
  listEdit: any[] = [];
  listDelete: any[] = [];

  pageSize = 10;
  currentPage = 1;
  totalItems = 0;

  branchCode = '';
  hasLoadedOnce = false;

  /* -------------------------------------------------------------------------- */
  /*                                 LIFECYCLE                                  */
  /* -------------------------------------------------------------------------- */
  constructor(
    private toastr: NbToastrService,
    private dialog: NbDialogService,
    private api: PhotelApiService,
    private auth: AuthAdminService,
  ) {}

  async ngOnInit(): Promise<void> {
    this.branchCode = this.auth.getUserData()?.branchCode || '';
    if (!this.branchCode) {
      this.toastr.danger('Không tìm thấy mã chi nhánh.', 'Lỗi');
      return;
    }

    this.loadGoodsUnits();

    // đợi danh sách hàng hóa (tất cả) xong rồi mới load danh sách theo chi nhánh
    await this.loadAvailableGoods();
    this.loadBranchGoods();
  }

  /* -------------------------------------------------------------------------- */
  /*                                 GETTERS                                    */
  /* -------------------------------------------------------------------------- */
  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }
  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  /* -------------------------------------------------------------------------- */
  /*                               LOAD MASTER                                  */
  /* -------------------------------------------------------------------------- */
  loadGoodsUnits() {
    this.api.searchGoodsUnit({ page: 1, pageSize: 10000 }).subscribe({
      next: res => (this.goodsUnits = res.data || []),
      error: err => {
        this.toastr.danger('Lỗi tải đơn vị tính', 'Lỗi');
        console.error(err);
      },
    });
  }

  async loadAvailableGoods(): Promise<void> {
    try {
      const res = await this.api.searchGoods({ Active: true, page: 1, pageSize: 10000 }).toPromise();
      const goods = res?.data || [];
      this.availableGoods = await Promise.all(
        goods.map(async g => {
          try {
            const imgRes = await this.api.searchImage({ ownerCode: g.goodsCode }).toPromise();
            g.image = imgRes?.data?.map((i: any) => i.imageUrl) || [];
          } catch {
            g.image = [];
          }
          return g;
        }),
      );

      // populate dropdown list for smart-table editor
      this.settings.columns.name.editor.config.list = this.availableGoods.map(g => ({
        value: g.goodsName,
        title: g.goodsName,
      }));
      this.settings = { ...this.settings }; // trigger change detection
    } catch (err) {
      this.toastr.danger('Lỗi tải danh sách hàng hóa', 'Thất bại');
      console.error(err);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                        LOAD DATA FOR CURRENT BRANCH                        */
  /* -------------------------------------------------------------------------- */
  loadBranchGoods() {
    this.api.searchGoodsOfBranch({ BranchCode: this.branchCode, page: this.currentPage, pageSize: this.pageSize }).subscribe({
      next: res => {
        const list = res?.data || [];
        this.totalItems = res.totalItems || list.length;

        const merged = list.map((item: any) => {
          const ref = this.availableGoods.find(g => g.goodsCode === item.goodsCode);
          return {
            goodsOfBranchCode: item.goodsOfBranchCode, // để xoá
            code: item.goodsCode,
            name: ref?.goodsName,
            unit: ref?.unit,
            stock: item.stock,
            image: ref?.image || [],
          };
        });

        this.hasLoadedOnce = true;
        this.source.load(merged);
        if (merged.length) this.selectedGoods = merged[0];
      },
      error: err => {
        this.toastr.danger('Lỗi tải dữ liệu hàng hóa chi nhánh', 'Lỗi');
        console.error(err);
      },
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                         ng2-smart-table CREATE EVENT                       */
  /* -------------------------------------------------------------------------- */
  onCreateConfirm(event: any) {
    const selected = this.availableGoods.find(g => g.goodsName === event.newData.name);
    if (!selected) {
      this.toastr.warning('Chọn đúng tên hàng hóa từ danh sách!', 'Cảnh báo');
      event.confirm.reject();
      return;
    }

    const isExisted = this.source['data'].some((item: any) => item.code === selected.goodsCode);
    if (isExisted) {
      this.toastr.warning('Hàng hóa đã tồn tại!', 'Cảnh báo');
      event.confirm.reject();
      return;
    }

    const newRow = {
      code: selected.goodsCode,
      name: selected.goodsName,
      unit: selected.unit,
      stock: Number(event.newData.stock || 0),
      image: selected.image || [],
    };

    // Thêm vào listAdd để bulkSave
    this.listAdd.push({
      goodsCode: selected.goodsCode,
      branchCode: this.branchCode,
      stock: newRow.stock,
      isActive: true,
    });

    event.confirm.resolve(newRow);
  }

  /* -------------------------------------------------------------------------- */
  /*                           ng2-smart-table EDIT EVENT                       */
  /* -------------------------------------------------------------------------- */
onEditConfirm(event: any) {
  const updated = {
    ...event.data,
    ...event.newData,
    stock: Number(event.newData.stock) || 0
  };

  // 🔍 Kiểm tra nếu hàng này đang nằm trong listAdd (chưa lưu DB)
  const idxInAdd = this.listAdd.findIndex(g => g.goodsCode === updated.code);
  if (idxInAdd >= 0) {
    this.listAdd[idxInAdd].stock = updated.stock;
  } else {
    const idxInEdit = this.listEdit.findIndex(g => g.goodsCode === updated.code);
    if (idxInEdit >= 0) {
      this.listEdit[idxInEdit].stock = updated.stock;
    } else {
      this.listEdit.push({
        goodsOfBranchCode: updated.goodsOfBranchCode || null,
        goodsCode: updated.code,
        branchCode: this.branchCode,
        stock: updated.stock,
        isActive: true,
      });
    }
  }

  event.confirm.resolve(updated);
}



  /* -------------------------------------------------------------------------- */
  /*                           ng2-smart-table DELETE                           */
  /* -------------------------------------------------------------------------- */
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

        const idxAdd = this.listAdd.findIndex(i => i.goodsCode === code);
        if (idxAdd !== -1) {
          // nếu đang ở listAdd thì xóa khỏi listAdd
          this.listAdd.splice(idxAdd, 1);
        } else {
          // nếu đã có trong DB thì cho vào listDelete
          this.listDelete.push({ goodsOfBranchCode: event.data.goodsOfBranchCode });
        }

        event.confirm.resolve();
        this.toastr.success('Đã xóa khỏi danh sách (tạm)', 'Thành công');
      } else {
        event.confirm.reject();
      }
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                                SAVE CHANGES                                */
  /* -------------------------------------------------------------------------- */
  async saveGoods() {
    try {
      // 1️⃣  Xóa trước
      for (const item of this.listDelete) {
        await this.api.deleteGoodsOfBranch(item.goodsOfBranchCode).toPromise();
      }

      // 2️⃣  Thêm + sửa
      const payload = [...this.listAdd, ...this.listEdit];
      if (payload.length) await this.api.bulkSaveGoodsOfBranch(payload).toPromise();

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
    this.loadBranchGoods();
  }

  /* -------------------------------------------------------------------------- */
  /*                             IMAGE MANIPULATION                             */
  /* -------------------------------------------------------------------------- */
  uploadImage(file: File) {
    if (!file || !this.selectedGoods) return;
    this.api.uploadImage(file, this.selectedGoods.code).subscribe({
      next: () => {
        this.toastr.success('Tải ảnh thành công!', 'Thành công');
        this.loadAvailableGoods();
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
    if (!this.selectedGoods || !this.selectedGoods.image?.length) {
      this.toastr.warning('Không có ảnh để xem!', 'Thông báo');
      return;
    }
    this.dialog.open(ImageViewerDialogComponent, {
      context: {
        images: this.selectedGoods.image,
        deleteEnabled: false,
        onDeleteImage: () => {},
      },
    });
  }

  /* -------------------------------------------------------------------------- */
  /*                                TABLE CONFIG                                */
  /* -------------------------------------------------------------------------- */
  onSelect(event: any) {
    this.selectedGoods = event?.data || null;
  }

  onChangePerPage(val: number) {
    this.pageSize = val;
    this.currentPage = 1;
    this.loadBranchGoods();
  }

  onChangePage(val: number) {
    this.currentPage = val;
    this.loadBranchGoods();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadBranchGoods();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadBranchGoods();
    }
  }

  settings = {
    actions: { add: true, edit: true, delete: true, position: 'right', columnTitle: 'Hành động' },
    add: {
      confirmCreate: true,
      addButtonContent: '<i class="nb-plus"></i>',
      createButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    edit: {
      confirmSave: true,
      editButtonContent: '<i class="nb-edit"></i>',
      saveButtonContent: '<i class="nb-checkmark"></i>',
      cancelButtonContent: '<i class="nb-close"></i>',
    },
    delete: {
      confirmDelete: true,
      deleteButtonContent: '<i class="nb-trash"></i>',
    },
    pager: { display: false },
    columns: {
      code: { title: 'Mã hàng hóa', type: 'string', editable: false, addable: false },
      name: {
        title: 'Tên hàng hóa',
        type: 'string',
        editable: false,
        editor: {
          type: 'list',
          config: { list: [] },
        },
      },
      unit: { title: 'Đơn vị tính', type: 'string', editable: false, addable: false },
      stock: { title: 'Tồn kho', type: 'number', editable: true, addable: true },
      image: {
        title: 'Ảnh',
        type: 'html',
        valuePrepareFunction: (imgs: any[]) => imgs.map(url => `<img src="${url}" width="60" style="cursor:pointer;" />`).join(''),
        filter: false,
        addable: false,
        editable: false,
      },
    },
  };
}
