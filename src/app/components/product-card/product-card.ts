import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../models/product.model';
import { DEFAULT_DISH_IMAGE } from '../../data/products.data';
import { UiService } from '../../services/ui.service';
import { WishlistService } from '../../services/wishlist.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="block2 dish-card">
      <div class="block2-pic hov-img0">
        <img
          [src]="product.image || fallbackImage"
          [alt]="product.name"
          loading="lazy"
          (error)="onImageError($event)"
        />

        <span class="food-badge">{{ product.category }}</span>
        <span class="food-rating" [attr.aria-label]="'Rated ' + product.rating.toFixed(1) + ' out of 5'">
          <i class="zmdi zmdi-star" aria-hidden="true"></i>
          {{ product.rating.toFixed(1) }}
        </span>

        <button
          type="button"
          class="block2-btn flex-c-m stext-103 cl2 size-102 bg0 bor2 hov-btn1 p-lr-15 trans-04 border-0"
          (click)="openQuickView($event)"
        >
          Order Now
        </button>
      </div>

      <div class="block2-txt flex-w flex-t p-t-14">
        <div class="block2-txt-child1 flex-col-l">
          <a
            [routerLink]="['/product', product.id]"
            class="stext-104 cl4 hov-cl1 trans-04 p-b-6"
          >
            {{ product.name }}
          </a>

          <span class="stext-105 cl3">
            &#36;{{ product.price.toFixed(2) }}
          </span>
        </div>

        <div class="block2-txt-child2 flex-r p-t-3">
          <button
            type="button"
            class="btn-addwish-b2 dis-block pos-relative bg-none border-0"
            [class.wish-active]="wishlist.isInWishlist(product.id)"
            [attr.aria-label]="wishlist.isInWishlist(product.id) ? 'Remove from favorites' : 'Save to favorites'"
            (click)="toggleWishlist($event)"
          >
            <img class="icon-heart1 dis-block trans-04" src="images/icons/icon-heart-01.png" alt="Save" />
            <img class="icon-heart2 dis-block trans-04 ab-t-l" src="images/icons/icon-heart-02.png" alt="Saved" />
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  private readonly ui = inject(UiService);
  readonly wishlist = inject(WishlistService);
  readonly fallbackImage = DEFAULT_DISH_IMAGE;

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.endsWith(this.fallbackImage)) {
      img.src = this.fallbackImage;
    }
  }

  openQuickView(event: Event): void {
    event.preventDefault();
    this.ui.openQuickView(this.product);
  }

  toggleWishlist(event: Event): void {
    event.preventDefault();
    const added = this.wishlist.toggle(this.product.id);
    this.ui.showToast(
      this.product.name,
      added ? 'Saved to favorites!' : 'Removed from favorites.',
      added ? 'success' : 'info'
    );
  }
}
