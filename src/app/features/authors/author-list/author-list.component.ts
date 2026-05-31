import { Component, inject, signal, viewChild } from '@angular/core';
import { ColDef } from 'ag-grid-community';
import { firstValueFrom } from 'rxjs';
import { form, required, minLength } from '@angular/forms/signals';
import { AgGridTableComponent } from '../../../shared/components/ag-grid-table/ag-grid-table.component';
import { DialogComponent } from '../../../shared/components/dialog/dialog.component';
import { ApiService } from '../../../core/services/api.service';
import { Author, AuthorRequest } from '../../../core/models/author.model';

@Component({
  selector: 'app-author-list',
  standalone: true,
  imports: [AgGridTableComponent, DialogComponent],
  templateUrl: './author-list.component.html',
})
export class AuthorListComponent {
  private readonly apiService = inject(ApiService);

  // dialog state
  readonly isDialogOpen = signal(false);
  readonly isEditing = signal(false);
  readonly isSaving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly selectedId = signal<number | null>(null);

  // grid ref for refresh
  private readonly grid = viewChild.required(AgGridTableComponent);

  // signal model
  readonly authorModel = signal({ name: '', bio: '' });

  // signal form
  readonly authorForm = form(this.authorModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    minLength(schema.name, 2, { message: 'Name must be at least 2 characters' });
  });

  // error helpers
  nameErrors() {
    return this.authorForm.name()?.errors()?.[0];
  }

  readonly columnDefs: ColDef[] = [
    { field: 'id', headerName: 'ID', maxWidth: 80 },
    { field: 'name', headerName: 'Name', flex: 2 },
    { field: 'bio', headerName: 'Bio', flex: 3 },
    {
      field: 'createdAt', headerName: 'Created',
      valueFormatter: p => p.value
        ? new Date(p.value).toLocaleDateString() : '',
    },
    {
      headerName: 'Actions',
      sortable: false,
      filter: false,
      maxWidth: 160,
      cellRenderer: (p: any) => `
        <div class="flex gap-1 items-center h-full">
          <button class="btn btn-xs btn-ghost"
            onclick="window.editAuthor(${p.data?.id}, '${p.data?.name}', \`${p.data?.bio}\`)">
            ✏️ Edit
          </button>
          <button class="btn btn-xs btn-error btn-ghost"
            onclick="window.deleteAuthor(${p.data?.id})">
            🗑️
          </button>
        </div>
      `,
    },
  ];

  ngOnInit() {
    (window as any).editAuthor = (id: number, name: string, bio: string) => {
      this.selectedId.set(id);
      this.isEditing.set(true);
      this.authorModel.set({ name, bio });
      this.isDialogOpen.set(true);
    };

    (window as any).deleteAuthor = async (id: number) => {
      if (!confirm('Delete this author?')) return;
      await firstValueFrom(this.apiService.delete('authors', id));
      this.grid().refresh();
    };
  }

  openAdd() {
    this.isEditing.set(false);
    this.selectedId.set(null);
    this.authorModel.set({ name: '', bio: '' });
    this.errorMessage.set(null);
    this.isDialogOpen.set(true);
  }

  closeDialog() {
    this.isDialogOpen.set(false);
    this.errorMessage.set(null);
  }

  async onSubmit(event: Event) {
    event.preventDefault();
    if (!this.authorForm().valid()) return;

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const payload: AuthorRequest = this.authorModel();

    try {
      if (this.isEditing()) {
        await firstValueFrom(
          this.apiService.put('authors', this.selectedId()!, payload)
        );
      } else {
        await firstValueFrom(
          this.apiService.post('authors', payload)
        );
      }
      this.closeDialog();
      this.grid().refresh();
    } catch (err: any) {
      this.errorMessage.set(
        err?.error?.message ?? 'Something went wrong'
      );
    } finally {
      this.isSaving.set(false);
    }
  }
}