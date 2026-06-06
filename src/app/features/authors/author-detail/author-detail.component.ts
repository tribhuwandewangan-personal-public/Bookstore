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
import { Author, AuthorRequest } from '../../../core/models/author.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-author-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './author-detail.component.html',
})
export class AuthorDetailComponent {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly router = inject(Router);

  // route parameter bound via withComponentInputBinding()
  readonly id = input<string>();

  readonly isNew = computed(() => this.id() === 'new');
  readonly isEditing = signal(false);
  readonly showForm = computed(() => this.isNew() || this.isEditing());

  // httpResource — fetches automatically when id changes and is not 'new'
  readonly authorResource = httpResource<Author>(() => {
    const id = this.id();
    if (!id || id === 'new') return undefined;
    return `${this.configService.apiUrl}/authors/${id}`;
  });

  readonly isSaving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  // signal model for the form
  readonly authorModel = signal({ name: '', bio: '' });

  // signal form
  readonly authorForm = form(this.authorModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    minLength(schema.name, 2, { message: 'At least 2 characters' });
  });

  constructor() {
    // Sync resource value to model when loaded
    effect(() => {
      const data = this.authorResource.value();
      if (data) {
        this.authorModel.set({
          name: data.name,
          bio: data.bio,
        });
      } else if (this.isNew()) {
        this.authorModel.set({ name: '', bio: '' });
      }
    });
  }

  toggleEdit() {
    this.isEditing.update((v) => !v);
  }

  // error helpers
  nameErrors() {
    return this.authorForm.name()?.errors()?.[0];
  }

  async onSubmit(event: Event) {
    event.preventDefault();
    if (!this.authorForm().valid()) return;

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const payload: AuthorRequest = this.authorModel();

    try {
      if (this.isEditing()) {
        await firstValueFrom(this.apiService.put('authors', Number(this.id()), payload));
      } else {
        await firstValueFrom(this.apiService.post('authors', payload));
      }
      this.router.navigate(['/authors']);
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message ?? 'Something went wrong');
    } finally {
      this.isSaving.set(false);
    }
  }

  goBack() {
    this.router.navigate(['/authors']);
  }
}
