import { Component, Input, OnChanges, SimpleChanges, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  FOOD_CATEGORIES,
  PRICE_RANGE_OPTIONS,
  PriceRange,
  ProductCategory,
  ProductFilter,
  SortOption,
} from '../../models/product.model';
import { ProductService } from '../../services/product.service';
import { AVAILABLE_OPTIONS, AVAILABLE_TAGS } from '../../data/products.data';
import { ProductCardComponent } from '../product-card/product-card';

@Component({
  selector: 'app-product-grid',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './product-grid.html',
})
export class ProductGridComponent implements OnChanges {
  @Input() showHeading = true;
  @Input() initialCategory: ProductCategory | 'all' = 'all';
  @Input() initialSearch = '';
  @Input() pageSize = 8;

  private readonly productService = inject(ProductService);

  readonly options = AVAILABLE_OPTIONS;
  readonly tags = AVAILABLE_TAGS;
  readonly priceOptions = PRICE_RANGE_OPTIONS;

  readonly category = signal<ProductCategory | 'all'>('all');
  readonly sort = signal<SortOption>('default');
  readonly priceRange = signal<PriceRange>('all');
  readonly color = signal('');
  readonly tag = signal('');
  readonly search = signal('');

  readonly showFilterPanel = signal(false);
  readonly showSearchPanel = signal(false);
  readonly visibleCount = signal(8);

  readonly categories: { key: ProductCategory | 'all'; label: string }[] = [
    { key: 'all', label: 'All Dishes' },
    ...FOOD_CATEGORIES,
  ];

  readonly sortOptions: { key: SortOption; label: string }[] = [
    { key: 'default', label: 'Recommended' },
    { key: 'popularity', label: 'Most Popular' },
    { key: 'rating', label: 'Top Rated' },
    { key: 'newness', label: 'New Additions' },
    { key: 'price-asc', label: 'Price: Low to High' },
    { key: 'price-desc', label: 'Price: High to Low' },
  ];

  readonly filteredProducts = computed(() => {
    const filter: ProductFilter = {
      category: this.category(),
      sort: this.sort(),
      priceRange: this.priceRange(),
      color: this.color(),
      tag: this.tag(),
      search: this.search(),
    };
    return this.productService.filterProducts(filter);
  });

  readonly displayedProducts = computed(() =>
    this.filteredProducts().slice(0, this.visibleCount())
  );

  readonly hasMore = computed(() => this.filteredProducts().length > this.visibleCount());

  readonly hasActiveFilters = computed(
    () =>
      this.category() !== 'all' ||
      this.sort() !== 'default' ||
      this.priceRange() !== 'all' ||
      this.color() !== '' ||
      this.tag() !== '' ||
      this.search().trim() !== ''
  );

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialCategory']) {
      this.category.set(this.initialCategory || 'all');
      this.visibleCount.set(this.pageSize);
    }
    if (changes['initialSearch']) {
      this.search.set(this.initialSearch || '');
      if (this.initialSearch) {
        this.showSearchPanel.set(true);
      }
      this.visibleCount.set(this.pageSize);
    }
    if (changes['pageSize'] && this.pageSize > 0) {
      this.visibleCount.set(this.pageSize);
    }
  }

  setCategory(cat: ProductCategory | 'all'): void {
    this.category.set(cat);
    this.visibleCount.set(this.pageSize);
  }

  setSort(s: SortOption): void {
    this.sort.set(s);
  }

  setPriceRange(p: PriceRange): void {
    this.priceRange.set(p);
  }

  setOption(opt: string): void {
    this.color.set(this.color() === opt ? '' : opt);
  }

  setTag(t: string): void {
    this.tag.set(this.tag() === t ? '' : t);
  }

  toggleFilterPanel(): void {
    const next = !this.showFilterPanel();
    this.showFilterPanel.set(next);
    if (next) this.showSearchPanel.set(false);
  }

  toggleSearchPanel(): void {
    const next = !this.showSearchPanel();
    this.showSearchPanel.set(next);
    if (next) this.showFilterPanel.set(false);
  }

  resetFilters(): void {
    this.category.set('all');
    this.sort.set('default');
    this.priceRange.set('all');
    this.color.set('');
    this.tag.set('');
    this.search.set('');
    this.visibleCount.set(this.pageSize);
  }

  loadMore(): void {
    this.visibleCount.update((c) => c + this.pageSize);
  }
}
