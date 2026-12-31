import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { adminGuard, authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Krusa Food — Home' },
  {
    path: 'home-02',
    loadComponent: () => import('./pages/home2/home2').then((m) => m.Home2Component),
    title: 'Krusa Food — Specials',
  },
  {
    path: 'home-03',
    loadComponent: () => import('./pages/home3/home3').then((m) => m.Home3Component),
    title: 'Krusa Food — Featured',
  },
  {
    path: 'product',
    loadComponent: () => import('./pages/shop/shop').then((m) => m.ShopComponent),
    title: 'Krusa Food — Menu',
  },
  {
    path: 'product/:id',
    loadComponent: () =>
      import('./pages/product-detail/product-detail').then((m) => m.ProductDetailComponent),
    title: 'Krusa Food — Dish Details',
  },
  {
    path: 'shopping-cart',
    loadComponent: () =>
      import('./pages/shopping-cart/shopping-cart').then((m) => m.ShoppingCartComponent),
    title: 'Krusa Food — Your Order',
  },
  { path: 'shoping-cart', redirectTo: 'shopping-cart', pathMatch: 'full' },
  {
    path: 'wishlist',
    loadComponent: () => import('./pages/wishlist/wishlist').then((m) => m.WishlistComponent),
    title: 'Krusa Food — Favorites',
  },
  {
    path: 'blog',
    loadComponent: () => import('./pages/blog/blog').then((m) => m.BlogComponent),
    title: 'Krusa Food — Stories',
  },
  {
    path: 'blog/:id',
    loadComponent: () =>
      import('./pages/blog-detail/blog-detail').then((m) => m.BlogDetailComponent),
    title: 'Krusa Food — Story',
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about').then((m) => m.AboutComponent),
    title: 'Krusa Food — About',
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.ContactComponent),
    title: 'Krusa Food — Contact',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginComponent),
    title: 'Krusa Food — Customer Login',
  },
  {
    path: 'my-orders',
    loadComponent: () => import('./pages/my-orders/my-orders').then((m) => m.MyOrdersComponent),
    canActivate: [authGuard],
    title: 'Krusa Food — My Orders',
  },
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./pages/admin-login/admin-login').then((m) => m.AdminLoginComponent),
    title: 'Krusa Food — Admin Login',
  },
  {
    path: 'admin/orders',
    loadComponent: () =>
      import('./pages/admin-orders/admin-orders').then((m) => m.AdminOrdersComponent),
    canActivate: [adminGuard],
    title: 'Krusa Food — Admin Console',
  },
  { path: '**', redirectTo: '' },
];
