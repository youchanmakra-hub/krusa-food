import { BannerItem, HeroSlide } from '../models/product.model';

export const STORE_INFO = {
  name: 'KRUSA FOOD',
  address: '8th floor, 2004 St, Phnom Penh, Cambodia',
  phone: '(+855) 12423242',
  email: 'hello@krusafood.com',
  credit: 'Eung Sopanha',
  shippingFreeThreshold: 25,
  standardShippingFee: 2.5,
  expressShippingFee: 5,
};

export const HERO_SLIDES_HOME1: HeroSlide[] = [
  {
    image: 'images/food/hero-feast.jpg',
    subtitle: 'Freshly Made Daily',
    title: 'Craft Burgers & More',
    buttonText: 'Order Now',
    buttonLink: '/product',
    category: 'burgers',
  },
  {
    image: 'images/food/hero-pizza.jpg',
    subtitle: '48-Hour Sourdough Crust',
    title: 'Wood-Fired Pizza',
    buttonText: 'Browse Pizzas',
    buttonLink: '/product',
    category: 'pizza',
  },
  {
    image: 'images/food/hero-noodles.jpg',
    subtitle: 'Slow-Simmered & Wok-Charred',
    title: 'Hot Noodle Bowls',
    buttonText: 'Explore Noodles',
    buttonLink: '/product',
    category: 'noodles',
  },
];

export const HERO_SLIDES_HOME2: HeroSlide[] = [
  {
    image: 'images/food/hero-pizza.jpg',
    subtitle: 'Weekend Specials',
    title: 'Stone-Oven Pies',
    buttonText: 'Order Pizza',
    buttonLink: '/product',
    category: 'pizza',
  },
  {
    image: 'images/food/hero-noodles.jpg',
    subtitle: 'Chef Signature Broths',
    title: 'Ramen & Pad Thai',
    buttonText: 'Order Noodles',
    buttonLink: '/product',
    category: 'noodles',
  },
  {
    image: 'images/food/hero-feast.jpg',
    subtitle: 'Hot & Fast Delivery',
    title: 'Kitchen Favorites',
    buttonText: 'See Full Menu',
    buttonLink: '/product',
    category: 'all',
  },
];

export const HERO_SLIDES_HOME3: HeroSlide[] = HERO_SLIDES_HOME1;

export const BANNERS_HOME1: BannerItem[] = [
  {
    image: 'images/food/burger-smash.jpg',
    title: 'Burgers',
    subtitle: 'Smashed & Juicy',
    category: 'burgers',
    cta: 'Order Now',
  },
  {
    image: 'images/food/pizza-margherita.jpg',
    title: 'Pizza',
    subtitle: 'Wood-Fired Crust',
    category: 'pizza',
    cta: 'Order Now',
  },
  {
    image: 'images/food/hero-noodles.jpg',
    title: 'Noodles',
    subtitle: 'Broths & Wok Bowls',
    category: 'noodles',
    cta: 'Order Now',
  },
];

export const BANNERS_HOME2: BannerItem[] = [
  {
    image: 'images/food/burger-smash.jpg',
    title: 'Burgers',
    subtitle: 'House Smash & Crispy Chicken',
    category: 'burgers',
    cta: 'Order Now',
  },
  {
    image: 'images/food/pizza-margherita.jpg',
    title: 'Pizza',
    subtitle: '48-Hour Sourdough',
    category: 'pizza',
    cta: 'Order Now',
  },
  {
    image: 'images/food/hero-noodles.jpg',
    title: 'Noodles',
    subtitle: 'Ramen & Wok Stir-Fry',
    category: 'noodles',
    cta: 'Order Now',
  },
  {
    image: 'images/food/drink-matcha.jpg',
    title: 'Drinks',
    subtitle: 'Matcha, Coffee & Fizz',
    category: 'drinks',
    cta: 'Order Now',
  },
  {
    image: 'images/food/dessert-lava.jpg',
    title: 'Desserts',
    subtitle: 'Warm Cakes & Cheesecakes',
    category: 'desserts',
    cta: 'Order Now',
  },
];

export const GALLERY_IMAGES: string[] = [
  'images/food/burger-smash.jpg',
  'images/food/pizza-margherita.jpg',
  'images/food/hero-noodles.jpg',
  'images/food/drink-matcha.jpg',
  'images/food/dessert-lava.jpg',
  'images/food/hero-feast.jpg',
  'images/food/hero-pizza.jpg',
  'images/food/burger-smash.jpg',
  'images/food/pizza-margherita.jpg',
];

export const PAYMENT_ICONS: string[] = [
  'images/icons/icon-pay-01.png',
  'images/icons/icon-pay-02.png',
  'images/icons/icon-pay-03.png',
  'images/icons/icon-pay-04.png',
  'images/icons/icon-pay-05.png',
];
