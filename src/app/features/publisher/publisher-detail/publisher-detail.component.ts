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
import { Publisher, PublisherRequest } from '../../../core/models/publisher.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-publisher-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './publisher-detail.component.html',
})
export class PublisherDetailComponent {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly router = inject(Router);

  // route parameter bound via withComponentInputBinding()
  readonly id = input<string>();

  readonly isNew = computed(() => this.id() === 'new');
  readonly isEditing = signal(false);
  readonly showForm = computed(() => this.isNew() || this.isEditing());

  // httpResource — fetches automatically when id changes and is not 'new'
  readonly publisherResource = httpResource<Publisher>(() => {
    const id = this.id();
    if (!id || id === 'new') return undefined;
    return `${this.configService.apiUrl}/publishers/${id}`;
  });

  readonly isSaving = signal(false);
  readonly errorMessage = signal<string | null>(null);

  // signal model for the form
  readonly publisherModel = signal({ name: '' });

  // signal form
  readonly publisherForm = form(this.publisherModel, (schema) => {
    required(schema.name, { message: 'Name is required' });
    minLength(schema.name, 2, { message: 'At least 2 characters' });
  });

  constructor() {
    // Sync resource value to model when loaded
    effect(() => {
      const data = this.publisherResource.value();
      if (data) {
        this.publisherModel.set({
          name: data.name,
        });
      } else if (this.isNew()) {
        this.publisherModel.set({ name: '' });
      }
    });
  }

  toggleEdit() {
    this.isEditing.update((v) => !v);
  }

  // error helpers
  nameErrors() {
    return this.publisherForm.name()?.errors()?.[0];
  }

  async onSubmit(event: Event) {
    event.preventDefault();
    if (!this.publisherForm().valid()) return;

    this.isSaving.set(true);
    this.errorMessage.set(null);

    const payload: PublisherRequest = this.publisherModel();

    try {
      if (this.isEditing()) {
        await firstValueFrom(this.apiService.put('publishers', Number(this.id()), payload));
      } else {
        await firstValueFrom(this.apiService.post('publishers', payload));
      }
      this.router.navigate(['/publishers']);
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message ?? 'Something went wrong');
    } finally {
      this.isSaving.set(false);
    }
  }

  goBack() {
    this.router.navigate(['/publishers']);
  }
}
