import {
  Component,
  computed,
  inject,
  input,
  signal,
  effect,
} from '@angular/core';
import { Router } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { form, required, minLength } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { ConfigService } from '../../../core/services/config.service';
import { Category, CategoryRequest } from '../../../core/models/category.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-category-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './category-detail.component.html',
})
export class CategoryDetailComponent {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly router = inject(Router);

  // route parameter bound via withComponentInputBinding()
  readonly id = input<string>();

  readonly isNew = computed(() => this.id() === 'new');
  readonly isEditing = signal(false);
  readonly showForm = computed(() => this.isNew() || this.isEditing());

  // httpResource — fetches automatically when id changes and is not 'new'
  readonly categoryResource = httpResource<Category>(() => {
    const id = this.id();
    if (!id || id === 'new') return undefined;
    return `${this.configService.apiUrl}/categories/${id}`;
  });

  readonly isSaving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  // signal model for the form
  readonly categoryModel = signal({ name: '', description: '' });

  // signal form
  readonly categoryForm = form(this.categoryModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    minLength(schema.name, 2, { message: 'At least 2 characters' });
  });

  constructor() {
    // Sync resource value to model when loaded
    effect(() => {
      const data = this.categoryResource.value();
      if (data) {
        this.categoryModel.set({
          name: data.name,
          description: data.description,
        });
      } else if (this.isNew()) {
        this.categoryModel.set({ name: '', description: '' });
      }
    });
  }

  toggleEdit() {
    this.isEditing.update((v) => !v);
  }

  // error helpers
  nameErrors() {
    return this.categoryForm.name()?.errors()?.[0];
  }

  async onSubmit(event: Event) {
    event.preventDefault();
    if (!this.categoryForm().valid()) return;

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const payload: CategoryRequest = this.categoryModel();

    try {
      if (this.isEditing()) {
        await firstValueFrom(this.apiService.put('categories', Number(this.id()), payload));
      } else {
        await firstValueFrom(this.apiService.post('categories', payload));
      }
      this.router.navigate(['/categories']);
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message ?? 'Something went wrong');
    } finally {
      this.isSaving.set(false);
    }
  }

  goBack() {
    this.router.navigate(['/categories']);
  }
}
