import { Component } from '@angular/core';
import { LocalDataSource } from 'ng2-smart-table';

@Component({
  selector: 'ngx-smart-table',
  templateUrl: './smart-table.component.html',
  styleUrls: ['./smart-table.component.scss'],
})
export class SmartTableComponent {
  settings = {
    pager: { display: false },
    columns: {
      id: { title: 'ID', type: 'number' },
      firstName: { title: 'First Name', type: 'string' },
      lastName: { title: 'Last Name', type: 'string' },
    },
  };

  source = new LocalDataSource();
  allData = Array.from({ length: 1730 }, (_, i) => ({
    id: i + 1,
    firstName: `First ${i + 1}`,
    lastName: `Last ${i + 1}`,
  }));

  currentPage = 1;
  perPage = 20;
  totalCount = this.allData.length;

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.perPage);
  }

  get pageList(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  ngOnInit() {
    this.loadPage(1);
  }

  loadPage(page: number) {
    const start = (page - 1) * this.perPage;
    const end = start + this.perPage;
    const data = this.allData.slice(start, end);
    this.source.load(data);
    this.currentPage = page;
  }

  onChangePerPage(value: number) {
    this.perPage = value;
    this.currentPage = 1;
    this.loadPage(this.currentPage);
  }

  onChangePage(page: number) {
    this.loadPage(page);
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.loadPage(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.loadPage(this.currentPage + 1);
    }
  }
}
