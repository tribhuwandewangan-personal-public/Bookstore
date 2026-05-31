import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ColDef } from 'ag-grid-community';
import { AgGridTableComponent } from '../../../shared/components/ag-grid-table/ag-grid-table.component';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [AgGridTableComponent],
  templateUrl: './book-list.component.html',
})
export class BookListComponent {
  private readonly router = inject(Router);

  readonly columnDefs: ColDef[] = [
    { field: 'id', headerName: 'ID', maxWidth: 80 },
    { field: 'title', headerName: 'Title', flex: 2 },
    { field: 'author.name', headerName: 'Author' },
    { field: 'category.name', headerName: 'Category' },
    {
      field: 'price',
      headerName: 'Price',
      valueFormatter: p => `$${p.value?.toFixed(2)}`,
      filter: 'agNumberColumnFilter',
    },
    {
      field: 'stock',
      headerName: 'Stock',
      filter: 'agNumberColumnFilter',
      cellClass: p => p.value < 5 ? 'text-error font-bold' : '',
    },
    {
      headerName: 'Actions',
      sortable: false,
      filter: false,
      maxWidth: 120,
      cellRenderer: (p: any) => `
        <button class="btn btn-xs btn-ghost"
          onclick="window.viewBook(${p.data?.id})">
          View
        </button>
      `,
    },
  ];

  ngOnInit() {
    (window as any).viewBook = (id: number) => {
      this.router.navigate(['/books', id]);
    };
  }
}