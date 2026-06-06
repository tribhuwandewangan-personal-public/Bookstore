import { Component, computed, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { ConfigService } from '../../../core/services/config.service';
import { Order } from '../../../core/models/order.model';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './order-detail.component.html',
})
export class OrderDetailComponent {
  private readonly configService = inject(ConfigService);
  private readonly router = inject(Router);

  // route parameter
  readonly id = input.required<string>();

  // Resources
  readonly orderResource = httpResource<Order>(() => 
    `${this.configService.apiUrl}/orders/${this.id()}`
  );

  goBack() {
    this.router.navigate(['/orders']);
  }
}
