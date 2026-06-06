import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { ConfigService } from '../../../core/services/config.service';
import { SummaryDto } from '../../../core/models/common.model';
import { BookDetail } from '../../../core/models/book.model';
import { CreateOrderRequest } from '../../../core/models/order.model';
import { SummaryDropdownComponent } from '../../../shared/components/summary-dropdown/summary-dropdown.component';
import { FormsModule } from '@angular/forms';
import { form, required, min } from '@angular/forms/signals';

interface CartItem {
  bookId: number;
  title: string;
  authorName: string;
  unitPrice: number;
  quantity: number;
  availableStock: number;
}

@Component({
  selector: 'app-order-create',
  standalone: true,
  imports: [CommonModule, RouterLink, SummaryDropdownComponent, FormsModule],
  templateUrl: './order-create.component.html',
})
export class OrderCreateComponent {
  private readonly apiService = inject(ApiService);
  private readonly configService = inject(ConfigService);
  private readonly router = inject(Router);

  // Resources
  readonly booksResource = httpResource<SummaryDto[]>(
    () => `${this.configService.apiUrl}/books/summary`
  );

  readonly selectedBookId = signal<number>(0);
  readonly bookDetailsResource = httpResource<BookDetail>(
    () => this.selectedBookId() > 0 ? `${this.configService.apiUrl}/books/${this.selectedBookId()}` : undefined
  );

  // Form for adding to cart
  readonly addModel = signal({ quantity: 1 });
  readonly addForm = form(this.addModel, schema => {
    required(schema.quantity);
    min(schema.quantity, 1);
  });

  // Cart State
  readonly cartItems = signal<CartItem[]>([]);
  readonly isPlacingOrder = signal(false);

  // Computed
  readonly totalAmount = computed(() => 
    this.cartItems().reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0)
  );

  readonly totalItems = computed(() => 
    this.cartItems().reduce((acc, item) => acc + item.quantity, 0)
  );

  readonly canPlaceOrder = computed(() => 
    this.cartItems().length > 0 && 
    this.cartItems().every(item => item.quantity > 0 && item.quantity <= item.availableStock)
  );

  readonly stockExceeded = computed(() => {
    const details = this.bookDetailsResource.value();
    if (!details) return false;
    return this.addModel().quantity > details.stock;
  });

  addToCart() {
    const details = this.bookDetailsResource.value();
    if (!details || this.stockExceeded() || !this.addForm().valid()) return;

    this.cartItems.update(prev => {
      const existing = prev.find(item => item.bookId === details.id);
      if (existing) {
        return prev.map(item => 
          item.bookId === details.id 
            ? { ...item, quantity: item.quantity + this.addModel().quantity }
            : item
        );
      }
      return [...prev, {
        bookId: details.id,
        title: details.title,
        authorName: details.author?.name || 'Unknown',
        unitPrice: details.price,
        quantity: this.addModel().quantity,
        availableStock: details.stock
      }];
    });

    // Reset selection
    this.selectedBookId.set(0);
    this.addModel.set({ quantity: 1 });
  }

  updateQuantity(bookId: number, qty: number) {
    this.cartItems.update(prev => 
      prev.map(item => item.bookId === bookId ? { ...item, quantity: qty } : item)
    );
  }

  removeFromCart(bookId: number) {
    this.cartItems.update(prev => prev.filter(item => item.bookId !== bookId));
  }

  async placeOrder() {
    if (!this.canPlaceOrder()) return;

    this.isPlacingOrder.set(true);
    const request: CreateOrderRequest = {
      items: this.cartItems().map(item => ({
        bookId: item.bookId,
        quantity: item.quantity
      }))
    };

    try {
      await firstValueFrom(this.apiService.post('orders', request));
      this.router.navigate(['/orders']);
    } catch (err) {
      alert('Failed to place order. Please try again.');
    } finally {
      this.isPlacingOrder.set(false);
    }
  }
}
