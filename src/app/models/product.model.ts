export const FOOD_CATEGORIES = [
  { key: 'burgers', label: 'Burgers' },
  { key: 'pizza', label: 'Pizza' },
  { key: 'noodles', label: 'Noodles' },
  { key: 'drinks', label: 'Drinks' },
  { key: 'desserts', label: 'Desserts' },
] as const;

export type ProductCategory = (typeof FOOD_CATEGORIES)[number]['key'];

export const VALID_CATEGORIES: ProductCategory[] = FOOD_CATEGORIES.map((c) => c.key);

export type SortOption =
  | 'default'
  | 'popularity'
  | 'rating'
  | 'newness'
  | 'price-asc'
  | 'price-desc';

export type PriceRange = 'all' | '0-5' | '5-10' | '10-15' | '15-25' | '25+';

export const PRICE_RANGE_OPTIONS: { key: PriceRange; label: string }[] = [
  { key: 'all', label: 'All Prices' },
  { key: '0-5', label: 'Under $5.00' },
  { key: '5-10', label: '$5.00 - $10.00' },
  { key: '10-15', label: '$10.00 - $15.00' },
  { key: '15-25', label: '$15.00 - $25.00' },
  { key: '25+', label: '$25.00+' },
];

export interface ProductReview {
  id: string;
  author: string;
  email: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  category: ProductCategory;
  image: string;
  gallery: string[];
  description: string;
  shortDescription: string;
  /** Dining options (e.g. Original, Spicy, Vegetarian). Kept named `colors` for API compatibility. */
  colors: string[];
  /** Portion sizes (e.g. Regular, Large, Medium 10"). Kept named `sizes` for API compatibility. */
  sizes: string[];
  tags: string[];
  sku: string;
  /** Serving weight or volume. */
  weight: string;
  /** Estimated kitchen prep time. */
  dimensions: string;
  /** Key ingredients. */
  materials: string;
  rating: number;
  popularity: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isSale?: boolean;
}

export interface CartItem {
  id: string;
  productId: number;
  name: string;
  price: number;
  image: string;
  qty: number;
  size: string;
  color: string;
}

export interface ProductFilter {
  category: ProductCategory | 'all';
  sort: SortOption;
  priceRange: PriceRange;
  color: string;
  tag: string;
  search: string;
}

export interface HeroSlide {
  image: string;
  subtitle: string;
  title: string;
  buttonText: string;
  buttonLink: string;
  category?: ProductCategory | 'all';
}

export interface BannerItem {
  image: string;
  title: string;
  subtitle: string;
  category: ProductCategory | 'all';
  cta: string;
}

export interface CheckoutInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  paymentMethod: 'card' | 'cod' | 'bank';
  notes: string;
}
