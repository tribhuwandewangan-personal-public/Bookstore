import { Component, inject, signal, viewChild } from '@angular/core';
import { ColDef } from 'ag-grid-community';
import { firstValueFrom } from 'rxjs';
import { form, required, minLength } from '@angular/forms/signals';
import { AgGridTableComponent } from '../../../shared/components/ag-grid-table/ag-grid-table.component';
import { DialogComponent } from '../../../shared/components/dialog/dialog.component';
import { ApiService } from '../../../core/services/api.service';
import { CategoryRequest } from '../../../core/models/category.model';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [AgGridTableComponent, DialogComponent],
  templateUrl: './category-list.component.html',
})
export class CategoryListComponent {
  private readonly apiService = inject(ApiService);
  private readonly grid = viewChild.required(AgGridTableComponent);

  // dialog state
  readonly isDialogOpen = signal(false);
  readonly isEditing = signal(false);
  readonly isSaving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedId = signal<number | null>(null);

  // signal model
  readonly categoryModel = signal({ name: '', description: '' });

  // signal form
  readonly categoryForm = form(this.categoryModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    minLength(schema.name, 2, { message: 'At least 2 characters' });
  });

  // error helpers
  nameErrors() {
    return this.categoryForm.name()?.errors()?.[0];
  }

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
            onclick="window.editCategory(${p.data?.id}, '${p.data?.name}', \`${p.data?.description}\`)">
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
    (window as any).editCategory = (id: number, name: string, description: string) => {
      this.selectedId.set(id);
      this.isEditing.set(true);
      this.categoryModel.set({ name, description });
      this.isDialogOpen.set(true);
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
    this.isEditing.set(false);
    this.selectedId.set(null);
    this.categoryModel.set({ name: '', description: '' });
    this.errorMessage.set(null);
    this.isDialogOpen.set(true);
  }

  closeDialog() {
    this.isDialogOpen.set(false);
    this.errorMessage.set(null);
  }

  async onSubmit(event: Event) {
  event.preventDefault();
  if (!this.categoryForm().valid()) return;

  this.isSaving.set(true);
  this.errorMessage.set(null);

  try {
    const payload: CategoryRequest = this.categoryModel();

    if (this.isEditing()) {
      await firstValueFrom(
        this.apiService.put('categories', this.selectedId()!, payload)
      );
    } else {
      await firstValueFrom(
        this.apiService.post('categories', payload)
      );
    }

    this.closeDialog();
    this.grid().refresh();  // uses stored api, unaffected by dialog

  } catch (err: any) {
    this.errorMessage.set(err?.error?.message ?? 'Something went wrong');
  } finally {
    this.isSaving.set(false);
  }
}


}
