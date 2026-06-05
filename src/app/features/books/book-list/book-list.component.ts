import { Component, inject, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { ColDef } from 'ag-grid-community';
import { firstValueFrom } from 'rxjs';
import { AgGridTableComponent } from '../../../shared/components/ag-grid-table/ag-grid-table.component';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [AgGridTableComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './book-list.component.html',
})
export class BookListComponent {
  private readonly router = inject(Router);
  private readonly apiService = inject(ApiService);
  private readonly grid = viewChild.required(AgGridTableComponent);

  readonly columnDefs: ColDef[] = [
    { field: 'id', headerName: 'ID', maxWidth: 80 },
    { field: 'title', headerName: 'Title', flex: 2 },
    { field: 'author.name', headerName: 'Author' },
    { field: 'category.name', headerName: 'Category' },
    {
      field: 'price',
      headerName: 'Price',
      valueFormatter: (p) => `$${p.value?.toFixed(2)}`,
      filter: 'agNumberColumnFilter',
    },
    {
      field: 'stock',
      headerName: 'Stock',
      filter: 'agNumberColumnFilter',
      cellClass: (p) => (p.value < 5 ? 'text-error font-bold' : ''),
    },
    {
      headerName: 'Actions',
      sortable: false,
      filter: false,
      maxWidth: 120,
      cellRenderer: (p: any) => `
        <div class="flex gap-1 items-center h-full">
          <button class="btn btn-xs btn-ghost"
            onclick="window.viewBook(${p.data?.id})">
            👁️ View
          </button>
          <button class="btn btn-xs btn-error btn-ghost"
            onclick="window.deleteBook(${p.data?.id})">
            🗑️
          </button>
        </div>
      `,
    },
  ];

  ngOnInit() {
    (window as any).viewBook = (id: number) => {
      this.router.navigate(['/books', id]);
    };

    (window as any).deleteBook = async (id: number) => {
      if (!confirm('Delete this book?')) return;
      try {
        await firstValueFrom(this.apiService.delete('books', id));
        this.grid().refresh();
      } catch {
        alert('Failed to delete book');
      }
    };
  }

  openAdd() {
    this.router.navigate(['/books', 'new']);
  }
}
