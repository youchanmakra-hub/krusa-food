import { Component, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UiService } from '../../services/ui.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { clampQuantity } from '../../utils/format';

@Component({
  selector: 'app-quick-view-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './quick-view-modal.html',
})
export class QuickViewModalComponent {
  readonly ui = inject(UiService);
  private readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);

  readonly activeImage = signal('');
  readonly selectedSize = signal('');
  readonly selectedColor = signal('');
  readonly qty = signal(1);

  constructor() {
    effect(() => {
      const product = this.ui.quickViewProduct();
      if (product) {
        this.activeImage.set(product.gallery[0] || product.image);
        this.selectedSize.set('');
        this.selectedColor.set('');
        this.qty.set(1);
      }
    });
  }

  selectImage(img: string): void {
    this.activeImage.set(img);
  }

  decreaseQty(): void {
    this.qty.update((q) => Math.max(1, q - 1));
  }

  increaseQty(): void {
    this.qty.update((q) => Math.min(99, q + 1));
  }

  onQtyInput(val: number): void {
    this.qty.set(clampQuantity(val));
  }

  addToCart(): void {
    const product = this.ui.quickViewProduct();
    if (!product) return;

    const missing = [
      ...(product.sizes.length && !this.selectedSize() ? ['portion'] : []),
      ...(product.colors.length && !this.selectedColor() ? ['option'] : []),
    ];
    if (missing.length) {
      this.ui.showToast(
        'Choose your options',
        `Please select a ${missing.join(' and ')} before adding this dish.`,
        'warning'
      );
      return;
    }

    this.cart.addItem(product, this.qty(), this.selectedSize(), this.selectedColor());
    this.ui.showToast(product.name, 'Added to your order!', 'success');
    this.ui.closeQuickView();
  }

  toggleWishlist(): void {
    const product = this.ui.quickViewProduct();
    if (!product) return;
    const added = this.wishlist.toggle(product.id);
    this.ui.showToast(
      product.name,
      added ? 'Saved to favorites!' : 'Removed from favorites.',
      added ? 'success' : 'info'
    );
  }
}
