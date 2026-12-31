import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService, ProductPayload } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ProductService } from '../../services/product.service';
import { UiService } from '../../services/ui.service';
import { DEFAULT_DISH_IMAGE, FOOD_IMAGE_PRESETS } from '../../data/products.data';
import { STORE_INFO } from '../../data/store.data';
import { OrderRecord, OrderStatus } from '../../models/auth.model';
import { FOOD_CATEGORIES, Product, ProductCategory } from '../../models/product.model';
import { formatPaymentMethod } from '../../utils/format';

interface DishFormModel {
  name: string;
  category: ProductCategory;
  price: number;
  image: string;
  shortDescription: string;
  description: string;
  sizesText: string;
  optionsText: string;
  tagsText: string;
  sku: string;
  weight: string;
  dimensions: string;
  materials: string;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNew: boolean;
  isSale: boolean;
}

function createEmptyDishForm(): DishFormModel {
  return {
    name: '',
    category: 'burgers',
    price: 9.9,
    image: DEFAULT_DISH_IMAGE,
    shortDescription: '',
    description: '',
    sizesText: 'Regular, Large',
    optionsText: 'Original, Spicy',
    tagsText: 'Signature',
    sku: '',
    weight: '320 g',
    dimensions: '15–20 mins',
    materials: '',
    isFeatured: false,
    isBestSeller: false,
    isNew: true,
    isSale: false,
  };
}

function parseList(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-orders.html',
})
export class AdminOrdersComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly productService = inject(ProductService);
  readonly auth = inject(AuthService);
  private readonly ui = inject(UiService);
  private readonly router = inject(Router);

  readonly store = STORE_INFO;
  readonly statuses: OrderStatus[] = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];
  readonly categories = FOOD_CATEGORIES;
  readonly imagePresets = FOOD_IMAGE_PRESETS;
  readonly fallbackImage = DEFAULT_DISH_IMAGE;
  readonly formatPayment = formatPaymentMethod;

  readonly activeTab = signal<'orders' | 'menu'>('orders');

  // Orders state
  readonly orders = signal<OrderRecord[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly searchQuery = signal('');
  readonly statusFilter = signal<'all' | OrderStatus>('all');
  readonly selectedOrder = signal<OrderRecord | null>(null);
  readonly updatingOrder = signal<string | null>(null);

  // Menu management state
  readonly dishes = signal<Product[]>([]);
  readonly menuLoading = signal(false);
  readonly menuError = signal('');
  readonly menuSearch = signal('');
  readonly menuCategoryFilter = signal<'all' | ProductCategory>('all');
  readonly showDishModal = signal(false);
  readonly editingDishId = signal<number | null>(null);
  readonly dishSaving = signal(false);
  readonly dishFormError = signal('');
  readonly pendingDeleteId = signal<number | null>(null);
  dishForm: DishFormModel = createEmptyDishForm();

  readonly filteredOrders = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();

    return this.orders().filter((order) => {
      if (status !== 'all' && order.status !== status) return false;
      if (!q) return true;
      const hay = [
        order.orderNumber,
        order.fullName,
        order.email,
        order.customerEmail || '',
        order.phone,
        order.city,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  });

  readonly filteredDishes = computed(() => {
    const q = this.menuSearch().trim().toLowerCase();
    const cat = this.menuCategoryFilter();

    return this.dishes().filter((dish) => {
      if (cat !== 'all' && dish.category !== cat) return false;
      if (!q) return true;
      const hay = [dish.name, dish.category, dish.sku, dish.shortDescription, ...dish.tags]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  });

  readonly totalRevenue = computed(() => this.orders().reduce((sum, o) => sum + o.total, 0));

  readonly pendingCount = computed(
    () => this.orders().filter((o) => o.status === 'Confirmed' || o.status === 'Processing').length
  );

  readonly deliveredCount = computed(
    () => this.orders().filter((o) => o.status === 'Delivered').length
  );

  ngOnInit(): void {
    this.loadOrders();
    this.loadDishes();
  }

  switchTab(tab: 'orders' | 'menu'): void {
    this.activeTab.set(tab);
    if (tab === 'menu' && this.dishes().length === 0) {
      this.loadDishes();
    }
  }

  loadOrders(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getAllOrders().subscribe({
      next: (list) => {
        this.orders.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Unable to load customer orders.');
        if (err?.status === 401 || err?.status === 403) {
          this.router.navigate(['/admin/login']);
        }
      },
    });
  }

  loadDishes(): void {
    this.menuLoading.set(true);
    this.menuError.set('');
    this.api.getProducts().subscribe({
      next: (list) => {
        this.dishes.set(list);
        this.productService.allProducts.set(list);
        this.menuLoading.set(false);
      },
      error: (err) => {
        this.menuLoading.set(false);
        this.menuError.set(err?.error?.message || 'Unable to load menu items.');
      },
    });
  }

  itemCount(order: OrderRecord): number {
    return order.items.reduce((sum, i) => sum + i.qty, 0);
  }

  updateStatus(order: OrderRecord, status: OrderStatus): void {
    if (order.status === status) return;
    this.updatingOrder.set(order.orderNumber);
    this.api.updateOrderStatus(order.orderNumber, status).subscribe({
      next: (updated) => {
        this.orders.update((list) =>
          list.map((o) => (o.orderNumber === updated.orderNumber ? updated : o))
        );
        if (this.selectedOrder()?.orderNumber === updated.orderNumber) {
          this.selectedOrder.set(updated);
        }
        this.updatingOrder.set(null);
        this.ui.showToast('Status Updated', `Order ${updated.orderNumber} marked as ${status}.`, 'success');
      },
      error: (err) => {
        this.updatingOrder.set(null);
        this.ui.showToast('Update Failed', err?.error?.message || 'Could not update status.', 'warning');
      },
    });
  }

  openAddDish(): void {
    this.editingDishId.set(null);
    this.dishForm = createEmptyDishForm();
    this.dishFormError.set('');
    this.showDishModal.set(true);
  }

  openEditDish(dish: Product): void {
    this.editingDishId.set(dish.id);
    this.dishForm = {
      name: dish.name,
      category: dish.category,
      price: dish.price,
      image: dish.image,
      shortDescription: dish.shortDescription,
      description: dish.description,
      sizesText: dish.sizes.join(', '),
      optionsText: dish.colors.join(', '),
      tagsText: dish.tags.join(', '),
      sku: dish.sku,
      weight: dish.weight,
      dimensions: dish.dimensions,
      materials: dish.materials,
      isFeatured: Boolean(dish.isFeatured),
      isBestSeller: Boolean(dish.isBestSeller),
      isNew: Boolean(dish.isNew),
      isSale: Boolean(dish.isSale),
    };
    this.dishFormError.set('');
    this.showDishModal.set(true);
  }

  closeDishModal(): void {
    this.showDishModal.set(false);
    this.dishFormError.set('');
  }

  onPresetSelected(path: string): void {
    if (path) {
      this.dishForm.image = path;
    }
  }

  saveDish(): void {
    if (this.dishSaving()) return;

    const name = this.dishForm.name.trim();
    const price = Number(this.dishForm.price);

    if (!name) {
      this.dishFormError.set('Please enter a dish name.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      this.dishFormError.set('Please enter a valid price greater than 0.');
      return;
    }

    const payload: ProductPayload = {
      name,
      category: this.dishForm.category,
      price: Number(price.toFixed(2)),
      image: this.dishForm.image.trim() || DEFAULT_DISH_IMAGE,
      shortDescription: this.dishForm.shortDescription.trim(),
      description: this.dishForm.description.trim() || this.dishForm.shortDescription.trim(),
      sizes: parseList(this.dishForm.sizesText),
      colors: parseList(this.dishForm.optionsText),
      tags: parseList(this.dishForm.tagsText),
      sku: this.dishForm.sku.trim(),
      weight: this.dishForm.weight.trim(),
      dimensions: this.dishForm.dimensions.trim(),
      materials: this.dishForm.materials.trim(),
      isFeatured: this.dishForm.isFeatured,
      isBestSeller: this.dishForm.isBestSeller,
      isNew: this.dishForm.isNew,
      isSale: this.dishForm.isSale,
    };

    const editId = this.editingDishId();
    this.dishSaving.set(true);
    this.dishFormError.set('');

    const request$ = editId
      ? this.api.updateProduct(editId, payload)
      : this.api.createProduct(payload);

    request$.subscribe({
      next: (saved) => {
        this.dishSaving.set(false);
        this.showDishModal.set(false);
        this.dishes.update((list) =>
          editId ? list.map((d) => (d.id === saved.id ? saved : d)) : [...list, saved]
        );
        this.productService.refreshFromApi();
        this.ui.showToast(
          editId ? 'Dish Updated' : 'Dish Added',
          `${saved.name} is now live on the menu.`,
          'success'
        );
      },
      error: (err) => {
        this.dishSaving.set(false);
        this.dishFormError.set(err?.error?.message || 'Could not save dish. Please try again.');
      },
    });
  }

  askDeleteDish(dishId: number): void {
    this.pendingDeleteId.set(dishId);
  }

  cancelDeleteDish(): void {
    this.pendingDeleteId.set(null);
  }

  confirmDeleteDish(dish: Product): void {
    this.api.deleteProduct(dish.id).subscribe({
      next: () => {
        this.pendingDeleteId.set(null);
        this.dishes.update((list) => list.filter((d) => d.id !== dish.id));
        this.productService.refreshFromApi();
        this.ui.showToast('Dish Deleted', `${dish.name} removed from the menu.`, 'info');
      },
      error: (err) => {
        this.pendingDeleteId.set(null);
        this.ui.showToast('Delete Failed', err?.error?.message || 'Could not remove dish.', 'warning');
      },
    });
  }

  onDishImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith(this.fallbackImage)) {
      img.src = this.fallbackImage;
    }
  }

  openReceipt(order: OrderRecord): void {
    this.selectedOrder.set(order);
  }

  closeReceipt(): void {
    this.selectedOrder.set(null);
  }

  printReceipt(order?: OrderRecord): void {
    if (order) {
      this.selectedOrder.set(order);
      setTimeout(() => window.print(), 100);
    } else {
      window.print();
    }
  }

  logout(): void {
    this.auth.logout();
    this.ui.showToast('Signed Out', 'You have been signed out of the admin console.', 'info');
    this.router.navigate(['/admin/login']);
  }
}
