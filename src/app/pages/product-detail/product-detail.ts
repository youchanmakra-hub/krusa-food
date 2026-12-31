import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { UiService } from '../../services/ui.service';
import { clampQuantity, isValidEmail } from '../../utils/format';
import { ProductCardComponent } from '../../components/product-card/product-card';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ProductCardComponent],
  templateUrl: './product-detail.html',
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly api = inject(ApiService);
  private readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private readonly ui = inject(UiService);

  readonly product = signal<Product | null>(null);
  readonly activeImage = signal('');
  readonly selectedSize = signal('');
  readonly selectedColor = signal('');
  readonly qty = signal(1);
  readonly activeTab = signal<'description' | 'info' | 'reviews'>('description');

  readonly reviewRating = signal(5);
  readonly reviewHoverRating = signal(0);
  readonly reviewComment = signal('');
  readonly reviewName = signal('');
  readonly reviewEmail = signal('');
  readonly reviewError = signal('');

  readonly relatedProducts = computed(() => {
    const p = this.product();
    return p ? this.productService.getRelated(p, 4) : [];
  });

  readonly reviews = computed(() => {
    const p = this.product();
    return p ? this.productService.getReviews(p.id) : [];
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));
          if (!Number.isInteger(id) || id < 1) return of(null);
          const localProduct = this.productService.getById(id);
          return localProduct
            ? of(localProduct)
            : this.api.getProductById(id).pipe(catchError(() => of(null)));
        })
      )
      .subscribe((found) => {
        if (!found) {
          this.product.set(null);
          return;
        }
        this.product.set(found);
        this.activeImage.set(found.gallery[0] || found.image);
        this.selectedSize.set('');
        this.selectedColor.set('');
        this.qty.set(1);
        this.activeTab.set('description');
        this.productService.loadReviewsFromApi(found.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
    const p = this.product();
    if (!p) return;

    const missing = [
      ...(p.sizes.length && !this.selectedSize() ? ['portion'] : []),
      ...(p.colors.length && !this.selectedColor() ? ['option'] : []),
    ];
    if (missing.length) {
      this.ui.showToast(
        'Choose your options',
        `Please select a ${missing.join(' and ')} before adding this dish.`,
        'warning'
      );
      return;
    }

    this.cart.addItem(p, this.qty(), this.selectedSize(), this.selectedColor());
    this.ui.showToast(p.name, `Added ${this.qty()} item(s) to your order!`, 'success');
  }

  toggleWishlist(): void {
    const p = this.product();
    if (!p) return;
    const added = this.wishlist.toggle(p.id);
    this.ui.showToast(
      p.name,
      added ? 'Saved to favorites!' : 'Removed from favorites.',
      added ? 'success' : 'info'
    );
  }

  submitReview(): void {
    const p = this.product();
    if (!p) return;

    const name = this.reviewName().trim();
    const email = this.reviewEmail().trim();
    const comment = this.reviewComment().trim();

    if (!name || !comment || !isValidEmail(email)) {
      this.reviewError.set('Please enter your name, a valid email, and your review.');
      return;
    }

    this.productService.addReview(p.id, {
      author: name,
      email,
      rating: this.reviewRating(),
      comment,
    });

    this.reviewError.set('');
    this.reviewName.set('');
    this.reviewEmail.set('');
    this.reviewComment.set('');
    this.reviewRating.set(5);
    this.ui.showToast('Review submitted!', 'Thank you for your feedback.', 'success');
  }
}
