import { Injectable, inject, signal } from '@angular/core';
import { PRODUCTS_DATA } from '../data/products.data';
import { PriceRange, Product, ProductFilter, ProductReview } from '../models/product.model';
import { ApiService } from './api.service';

const REVIEWS_STORAGE_KEY = 'cozakitchen_reviews_v1';

const DEFAULT_REVIEWS: Record<number, ProductReview[]> = {
  1: [
    {
      id: 'r-1',
      author: 'Ariana Lim',
      email: 'ariana@example.com',
      rating: 5,
      comment: 'The crispy edges on the patties and soft brioche bun are amazing. Arrived hot too!',
      date: 'Dec 15, 2026',
    },
  ],
  4: [
    {
      id: 'r-2',
      author: 'Sokha Lim',
      email: 'sokha@example.com',
      rating: 5,
      comment: 'Best wood-fired crust in town. Fresh basil and mozzarella tasted super fresh.',
      date: 'Dec 19, 2026',
    },
  ],
};

function matchesPriceRange(price: number, range: PriceRange): boolean {
  switch (range) {
    case '0-5':
      return price <= 5;
    case '5-10':
      return price >= 5 && price <= 10;
    case '10-15':
      return price >= 10 && price <= 15;
    case '15-25':
      return price >= 15 && price <= 25;
    case '25+':
      return price >= 25;
    default:
      return true;
  }
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly api = inject(ApiService);
  readonly allProducts = signal<Product[]>(PRODUCTS_DATA);
  private readonly reviewsMap = signal<Record<number, ProductReview[]>>(this.loadReviews());

  constructor() {
    this.refreshFromApi();
  }

  refreshFromApi(): void {
    this.api.getProducts().subscribe({
      next: (products) => {
        if (Array.isArray(products)) {
          this.allProducts.set(products);
        }
      },
      error: () => {
        // Keep local fallback menu when API server is offline.
      },
    });
  }

  loadReviewsFromApi(productId: number): void {
    this.api.getProductReviews(productId).subscribe({
      next: (reviews) => {
        if (Array.isArray(reviews)) {
          this.reviewsMap.update((current) => ({
            ...current,
            [productId]: reviews,
          }));
          this.saveReviews();
        }
      },
      error: () => {},
    });
  }

  getById(id: number): Product | undefined {
    return this.allProducts().find((p) => p.id === id);
  }

  getRelated(product: Product, limit = 4): Product[] {
    const sameCategory = this.allProducts().filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = this.allProducts().filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, limit);
  }

  getFeatured(limit = 3): Product[] {
    return this.allProducts()
      .filter((p) => p.isFeatured)
      .slice(0, limit);
  }

  filterProducts(filter: ProductFilter): Product[] {
    const query = filter.search.trim().toLowerCase();

    let result = this.allProducts().filter((product) => {
      if (filter.category !== 'all' && product.category !== filter.category) return false;
      if (filter.color && !product.colors.includes(filter.color)) return false;
      if (filter.tag && !product.tags.includes(filter.tag)) return false;
      if (!matchesPriceRange(product.price, filter.priceRange)) return false;

      if (query) {
        const haystack = [
          product.name,
          product.category,
          product.shortDescription,
          product.description,
          ...product.tags,
          ...product.colors,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    switch (filter.sort) {
      case 'popularity':
        result = [...result].sort((a, b) => b.popularity - a.popularity);
        break;
      case 'rating':
        result = [...result].sort((a, b) => b.rating - a.rating);
        break;
      case 'newness':
        result = [...result].sort(
          (a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.id - a.id
        );
        break;
      case 'price-asc':
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result = [...result].sort((a, b) => b.price - a.price);
        break;
    }

    return result;
  }

  getReviews(productId: number): ProductReview[] {
    return this.reviewsMap()[productId] ?? [];
  }

  addReview(productId: number, review: Omit<ProductReview, 'id' | 'date'>): ProductReview {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
    };

    this.reviewsMap.update((current) => ({
      ...current,
      [productId]: [newReview, ...(current[productId] ?? [])],
    }));
    this.saveReviews();

    this.api.addProductReview(productId, review).subscribe({
      next: (saved) => {
        this.reviewsMap.update((current) => ({
          ...current,
          [productId]: (current[productId] ?? []).map((r) =>
            r.id === newReview.id ? saved : r
          ),
        }));
        this.saveReviews();
      },
      error: () => {},
    });

    return newReview;
  }

  private loadReviews(): Record<number, ProductReview[]> {
    try {
      const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (!raw) return DEFAULT_REVIEWS;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : DEFAULT_REVIEWS;
    } catch {
      return DEFAULT_REVIEWS;
    }
  }

  private saveReviews(): void {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(this.reviewsMap()));
    } catch {
      // Ignore storage errors in private mode.
    }
  }
}
