import { Component, computed, inject, input, signal, effect } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { form, required, minLength } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { ConfigService } from '../../../core/services/config.service';
import { BookDetail, BookRequest } from '../../../core/models/book.model';
import { SummaryDto } from '../../../core/models/common.model';
import { CommonModule } from '@angular/common';
import { SummaryDropdownComponent } from '../../../shared/components/summary-dropdown/summary-dropdown.component';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, SummaryDropdownComponent],
  templateUrl: './book-detail.component.html',
})
export class BookDetailComponent {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly router = inject(Router);

  // route parameter
  readonly id = input.required<string>();

  readonly isNew = computed(() => this.id() === 'new');
  readonly isEditing = signal(false);
  readonly showForm = computed(() => this.isNew() || this.isEditing());

  // Resources
  readonly bookResource = httpResource<BookDetail>(() => {
    const id = this.id();
    return id !== 'new' ? `${this.configService.apiUrl}/books/${id}` : undefined;
  });

  readonly authorsResource = httpResource<SummaryDto[]>(
    () => `${this.configService.apiUrl}/authors/summary`,
  );

  readonly categoriesResource = httpResource<SummaryDto[]>(
    () => `${this.configService.apiUrl}/categories/summary`,
  );

  // Form state
  readonly isSaving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly bookModel = signal({
    title: '',
    description: '',
    price: 0,
    stock: 0,
    authorId: 0,
    categoryId: 0,
  });

  readonly bookForm = form(this.bookModel, (schema) => {
    required(schema.title, { message: 'Title is required' });
    minLength(schema.title, 3, { message: 'Min 3 characters' });
    required(schema.authorId, { message: 'Author is required' });
    required(schema.categoryId, { message: 'Category is required' });
  });

  constructor() {
    // Sync book data to form model when editing
    effect(() => {
      const b = this.bookResource.value();
      if (b) {
        this.bookModel.set({
          title: b.title,
          description: b.description,
          price: b.price,
          stock: b.stock,
          authorId: b.author?.id ?? 0,
          categoryId: b.category?.id ?? 0,
        });
      } else if (this.isNew()) {
        this.bookModel.set({
          title: '',
          description: '',
          price: 0,
          stock: 0,
          authorId: 0,
          categoryId: 0,
        });
      }
    });
  }

  async onSubmit(event: Event) {
    event.preventDefault();
    if (!this.bookForm().valid()) return;

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const payload: BookRequest = this.bookModel();

    try {
      if (this.isNew()) {
        const created = await firstValueFrom(this.apiService.post<BookDetail>('books', payload));
        this.router.navigate(['/books', created.id]);
      } else {
        await firstValueFrom(this.apiService.put('books', Number(this.id()), payload));
        this.isEditing.set(false);
        this.bookResource.reload();
      }
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message ?? 'Failed to save book');
    } finally {
      this.isSaving.set(false);
    }
  }

  toggleEdit() {
    this.isEditing.update((v) => !v);
  }

  stars(rating: number) {
    return Array.from({ length: 5 }, (_, i) => i < Math.round(rating));
  }

  goBack() {
    this.router.navigate(['/books']);
  }
}
