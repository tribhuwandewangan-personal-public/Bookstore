import { Component, inject, signal, viewChild, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ColDef } from 'ag-grid-community';
import { firstValueFrom } from 'rxjs';
import { AgGridTableComponent } from '../../../shared/components/ag-grid-table/ag-grid-table.component';
import { ApiService } from '../../../core/services/api.service';
import { DialogComponent } from '../../../shared/components/dialog/dialog.component';
import { Order, OrderStatus, UpdateOrderStatusRequest, OrderStatusMap } from '../../../core/models/order.model';
import { SummaryDropdownComponent } from '../../../shared/components/summary-dropdown/summary-dropdown.component';
import { SummaryDto } from '../../../core/models/common.model';
import { form, required } from '@angular/forms/signals';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [AgGridTableComponent, DialogComponent, CommonModule, RouterLink, SummaryDropdownComponent],
  templateUrl: './order-list.component.html',
})
export class OrderListComponent {
  private readonly apiService = inject(ApiService);
  private readonly router = inject(Router);
  private readonly grid = viewChild.required(AgGridTableComponent);

  // Status Dialog State
  readonly isStatusOpen = signal(false);
  readonly statusOrder = signal<Order | null>(null);
  
  readonly statusModel = signal({ status: '' as OrderStatus | '' });
  readonly statusForm = form(this.statusModel, schema => {
    required(schema.status);
  });

  readonly nextStatusOptions = computed<SummaryDto[]>(() => {
    const order = this.statusOrder();
    if (!order) return [];

    const transitions: Record<OrderStatus, OrderStatus[]> = {
      Pending: ['Confirmed', 'Cancelled'],
      Confirmed: ['Shipped', 'Cancelled'],
      Shipped: ['Delivered'],
      Delivered: [],
      Cancelled: [],
    };

    return (transitions[order.status] || []).map((s, idx) => ({ id: idx + 1, name: s }));
  });

  readonly selectedStatusId = computed(() => {
    const status = this.statusModel().status;
    const options = this.nextStatusOptions();
    const found = options.find(o => o.name === status);
    return found ? found.id : 0;
  });

  updateStatusModel(id: number) {
    const option = this.nextStatusOptions().find(o => o.id === id);
    if (option) {
      this.statusModel.set({ status: option.name as OrderStatus });
    }
  }

  readonly columnDefs: ColDef[] = [
    { field: 'id', headerName: 'ID', maxWidth: 80 },
    {
      field: 'status',
      headerName: 'Status',
      cellRenderer: (p: any) => {
        const status = p.value as OrderStatus;
        const colors: Record<OrderStatus, string> = {
          Pending: 'badge-warning',
          Confirmed: 'badge-info',
          Shipped: 'badge-primary',
          Delivered: 'badge-success',
          Cancelled: 'badge-error',
        };
        return `<span class="badge ${colors[status]} badge-sm font-semibold">${status}</span>`;
      },
    },
    {
      field: 'totalAmount',
      headerName: 'Total',
      valueFormatter: (p) => `$${p.value?.toFixed(2)}`,
    },
    { field: 'username', headerName: 'User' },
    {
      field: 'createdAt',
      headerName: 'Date',
      valueFormatter: (p) => (p.value ? new Date(p.value).toLocaleString() : ''),
    },
    {
      headerName: 'Actions',
      sortable: false,
      filter: false,
      minWidth: 200,
      cellRenderer: (p: any) => `
        <div class="flex gap-2 items-center h-full">
          <button class="btn btn-xs btn-ghost" onclick="window.viewOrder(${p.data?.id})">
            👁️ View
          </button>
          <button class="btn btn-xs btn-outline btn-primary" 
            onclick="window.updateStatus(${p.data?.id})"
            ${['Delivered', 'Cancelled'].includes(p.data?.status) ? 'disabled' : ''}>
            🔄 Status
          </button>
        </div>
      `,
    },
  ];

  ngOnInit() {
    (window as any).viewOrder = (id: number) => {
      this.router.navigate(['/orders', id]);
    };

    (window as any).updateStatus = async (id: number) => {
      const order = await firstValueFrom(this.apiService.get<Order>('orders', id));
      this.statusOrder.set(order);
      this.statusModel.set({ status: '' });
      this.isStatusOpen.set(true);
    };
  }

  async onStatusSubmit(event: Event) {
    event.preventDefault();
    if (!this.statusForm().valid()) return;

    const order = this.statusOrder();
    const status = this.statusModel().status;
    if (!order || !status) return;

    try {
      await firstValueFrom(
        this.apiService.put('orders', `${order.id}/status`, { 
          status: OrderStatusMap[status] 
        } as UpdateOrderStatusRequest)
      );
      this.isStatusOpen.set(false);
      this.grid().refresh();
    } catch (err) {
      alert('Failed to update status');
    }
  }
}
