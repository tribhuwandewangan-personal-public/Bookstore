import { Component, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ColDef } from 'ag-grid-community';
import { firstValueFrom } from 'rxjs';
import { AgGridTableComponent } from '../../../shared/components/ag-grid-table/ag-grid-table.component';
import { ApiService } from '../../../core/services/api.service';

import { DropdownFilterComponent } from '../../../shared/components/ag-grid-table/dropdown-filter.component';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [AgGridTableComponent],
  templateUrl: './book-list.component.html',
})
export class BookListComponent {
  private readonly router = inject(Router);
  private readonly apiService = inject(ApiService);
  private readonly grid = viewChild.required(AgGridTableComponent);

  readonly columnDefs: any[] = [
    { field: 'id', headerName: 'ID', maxWidth: 80 },
    {
      field: 'title',
      headerName: 'Title',
      flex: 2,
    },
    {
      field: 'author.name',
      headerName: 'Author',
      filter: DropdownFilterComponent,
      filterParams: {
        endpoint: 'authors',
      },
    },
    {
      field: 'category.name',
      headerName: 'Category',
      filter: DropdownFilterComponent,
      filterParams: {
        endpoint: 'categories',
      },
    },
    {
      field: 'price',
      headerName: 'Price',
      valueFormatter: (p: any) => `$${p.value?.toFixed(2)}`,
      filter: 'agNumberColumnFilter',
    },
    {
      field: 'stock',
      headerName: 'Stock',
      filter: 'agNumberColumnFilter',
      cellClass: (p: any) => (p.value < 5 ? 'text-error font-bold' : ''),
    },
    {
      headerName: 'Actions',
      sortable: false,
      filter: false,
      maxWidth: 100,
      cellRenderer: (p: any) => `
        <div class="flex gap-1 items-center h-full">
          <button class="btn btn-xs btn-ghost"
            onclick="window.viewBook(${p.data?.id})">
            👁️ View
          </button>
        </div>
      `,
    },
  ];

  ngOnInit() {
    (window as any).viewBook = (id: number) => {
      this.router.navigate(['/books', id]);
    };
  }

  openAdd() {
    this.router.navigate(['/books', 'new']);
  }
}
