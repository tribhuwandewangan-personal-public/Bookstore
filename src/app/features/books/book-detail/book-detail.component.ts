import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { ConfigService } from '../../../core/services/config.service';
import { BookDetail } from '../../../core/models/book.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './book-detail.component.html',
})
export class BookDetailComponent {
  private readonly router = inject(Router);
  private readonly configService = inject(ConfigService);

  // route parameter bound via withComponentInputBinding()
  readonly id = input.required<string>();

  // httpResource — fetches automatically, updates when id changes
  readonly book = httpResource<BookDetail>(() =>
    `${this.configService.apiUrl}/books/${this.id()}`
  );

  // star rating helper
  stars(rating: number) {
    return Array.from({ length: 5 }, (_, i) => i < Math.round(rating));
  }

  goBack() {
    this.router.navigate(['/books']);
  }
}