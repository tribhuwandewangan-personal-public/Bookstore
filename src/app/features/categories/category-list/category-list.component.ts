import { Component, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ColDef } from 'ag-grid-community';
import { firstValueFrom } from 'rxjs';
import { AgGridTableComponent } from '../../../shared/components/ag-grid-table/ag-grid-table.component';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [AgGridTableComponent],
  templateUrl: './category-list.component.html',
})
export class CategoryListComponent {
  private readonly apiService = inject(ApiService);
  private readonly router = inject(Router);
  private readonly grid = viewChild.required(AgGridTableComponent);

  readonly columnDefs: any[] = [
    { field: 'id', headerName: 'ID', maxWidth: 80 },
    {
      field: 'name',
      headerName: 'Name',
      flex: 2,
      filterConfig: { type: 'text', field: 'name', label: 'Name' },
    },
    { field: 'description', headerName: 'Description', flex: 3 },
    {
      field: 'createdAt',
      headerName: 'Created',
      valueFormatter: (p: any) => (p.value ? new Date(p.value).toLocaleDateString() : ''),
    },
    {
      headerName: 'Actions',
      sortable: false,
      filter: false,
      maxWidth: 100,
      cellRenderer: (p: any) => `
        <div class="flex gap-1 items-center h-full">
          <button class="btn btn-xs btn-ghost"
            onclick="window.viewCategory(${p.data?.id})">
            👁️ View
          </button>
        </div>
      `,
    },
  ];

  ngOnInit() {
    (window as any).viewCategory = (id: number) => {
      this.router.navigate(['/categories', id]);
    };
  }

  openAdd() {
    this.router.navigate(['/categories', 'new']);
  }
}
