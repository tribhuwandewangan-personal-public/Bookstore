import { Component, inject, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { ColDef } from 'ag-grid-community';
import { firstValueFrom } from 'rxjs';
import { AgGridTableComponent } from '../../../shared/components/ag-grid-table/ag-grid-table.component';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [AgGridTableComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './category-list.component.html',
})
export class CategoryListComponent {
  private readonly apiService = inject(ApiService);
  private readonly router = inject(Router);
  private readonly grid = viewChild.required(AgGridTableComponent);

  readonly columnDefs: ColDef[] = [
    { field: 'id', headerName: 'ID', maxWidth: 80 },
    { field: 'name', headerName: 'Name', flex: 2 },
    { field: 'description', headerName: 'Description', flex: 3 },
    {
      field: 'createdAt',
      headerName: 'Created',
      valueFormatter: (p) => (p.value ? new Date(p.value).toLocaleDateString() : ''),
    },
    {
      headerName: 'Actions',
      sortable: false,
      filter: false,
      maxWidth: 160,
      cellRenderer: (p: any) => `
        <div class="flex gap-1 items-center h-full">
          <button class="btn btn-xs btn-ghost"
            onclick="window.editCategory(${p.data?.id})">
            ✏️ Edit
          </button>
          <button class="btn btn-xs btn-error btn-ghost"
            onclick="window.deleteCategory(${p.data?.id})">
            🗑️
          </button>
        </div>
      `,
    },
  ];

  ngOnInit() {
    (window as any).editCategory = (id: number) => {
      this.router.navigate(['/categories', id]);
    };

    (window as any).deleteCategory = async (id: number) => {
      if (!confirm('Delete this category?')) return;
      try {
        await firstValueFrom(this.apiService.delete('categories', id));
        this.grid().refresh();
      } catch {
        alert('Failed to delete category');
      }
    };
  }

  openAdd() {
    this.router.navigate(['/categories', 'new']);
  }
}
