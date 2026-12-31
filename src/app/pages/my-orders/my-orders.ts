import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { UiService } from '../../services/ui.service';
import { OrderRecord, OrderStatus } from '../../models/auth.model';
import { formatPaymentMethod } from '../../utils/format';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './my-orders.html',
})
export class MyOrdersComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly ui = inject(UiService);
  readonly auth = inject(AuthService);

  readonly statuses: OrderStatus[] = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];
  readonly orders = signal<OrderRecord[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly updatingOrder = signal<string | null>(null);
  readonly formatPayment = formatPaymentMethod;

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getMyOrders().subscribe({
      next: (list) => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err?.error?.message || 'Unable to load your orders right now.');
        this.loading.set(false);
      },
    });
  }

  updateStatus(order: OrderRecord, status: OrderStatus): void {
    if (order.status === status) return;
    this.updatingOrder.set(order.orderNumber);
    this.api.updateOrderStatus(order.orderNumber, status).subscribe({
      next: (updated) => {
        this.orders.update((list) =>
          list.map((o) => (o.orderNumber === updated.orderNumber ? updated : o))
        );
        this.updatingOrder.set(null);
        this.ui.showToast(
          'Status Updated',
          `Order ${updated.orderNumber} marked as ${updated.status}.`,
          'success'
        );
      },
      error: (err) => {
        this.updatingOrder.set(null);
        this.ui.showToast(
          'Update Failed',
          err?.error?.message || 'Could not update order status.',
          'warning'
        );
      },
    });
  }
}
