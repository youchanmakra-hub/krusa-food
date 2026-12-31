import { Request, Response, Router } from 'express';
import { clampQty } from '../constants';
import { loadDb, saveDb } from '../store';
import { CartItem, DatabaseSchema } from '../types';

export const cartRouter = Router();

function slugifyPart(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildCartItemId(productId: number, size: string, color: string): string {
  const parts = [String(productId)];
  const portion = slugifyPart(size);
  const option = slugifyPart(color);
  if (portion) parts.push(portion);
  if (option) parts.push(option);
  return parts.join('-');
}

function formatCart(cart: CartItem[]) {
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = Number(cart.reduce((sum, item) => sum + item.price * item.qty, 0).toFixed(2));
  return { items: cart, itemCount, subtotal };
}

function getSessionId(req: Request): string {
  const raw = String(req.header('X-Coza-Session') || '').trim();
  return /^[a-z0-9-]{20,80}$/i.test(raw) ? raw : 'anonymous';
}

function getCart(db: DatabaseSchema, sessionId: string): CartItem[] {
  return (db.cartSessions[sessionId] ??= []);
}

function getWishlist(db: DatabaseSchema, sessionId: string): number[] {
  return (db.wishlistSessions[sessionId] ??= []);
}

// Cart
cartRouter.get('/cart', (req: Request, res: Response) => {
  const db = loadDb();
  res.json(formatCart(getCart(db, getSessionId(req))));
});

cartRouter.post('/cart', (req: Request, res: Response) => {
  const db = loadDb();
  const cart = getCart(db, getSessionId(req));
  const productId = Number(req.body.productId);

  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ message: 'Valid productId is required' });
    return;
  }

  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ message: 'Dish not found' });
    return;
  }

  const qty = clampQty(req.body.qty);
  const size = String(req.body.size || '').trim();
  const color = String(req.body.color || '').trim();
  const itemId = buildCartItemId(product.id, size, color);

  const existing = cart.find((item) => item.id === itemId);
  if (existing) {
    existing.qty = clampQty(existing.qty + qty);
  } else {
    cart.push({
      id: itemId,
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty,
      size,
      color,
    });
  }

  saveDb(db);
  res.status(201).json({ itemId, ...formatCart(cart) });
});

cartRouter.put('/cart/:itemId', (req: Request, res: Response) => {
  const db = loadDb();
  const cart = getCart(db, getSessionId(req));
  const item = cart.find((entry) => entry.id === String(req.params.itemId));
  if (!item) {
    res.status(404).json({ message: 'Cart item not found' });
    return;
  }

  item.qty = clampQty(req.body.qty);
  saveDb(db);
  res.json(formatCart(cart));
});

cartRouter.delete('/cart/:itemId', (req: Request, res: Response) => {
  const db = loadDb();
  const sessionId = getSessionId(req);
  const cart = getCart(db, sessionId);
  const itemId = String(req.params.itemId);
  const next = cart.filter((entry) => entry.id !== itemId);

  if (next.length === cart.length) {
    res.status(404).json({ message: 'Cart item not found' });
    return;
  }

  db.cartSessions[sessionId] = next;
  saveDb(db);
  res.json({ removedItemId: itemId, ...formatCart(next) });
});

cartRouter.delete('/cart', (req: Request, res: Response) => {
  const db = loadDb();
  const sessionId = getSessionId(req);
  db.cartSessions[sessionId] = [];
  saveDb(db);
  res.json(formatCart([]));
});

// Wishlist / Favorites
cartRouter.get('/wishlist', (req: Request, res: Response) => {
  const db = loadDb();
  const wishlist = getWishlist(db, getSessionId(req));
  const idSet = new Set(wishlist);
  const products = db.products.filter((p) => idSet.has(p.id));
  res.json({ count: products.length, productIds: wishlist, products });
});

cartRouter.post('/wishlist', (req: Request, res: Response) => {
  const db = loadDb();
  const wishlist = getWishlist(db, getSessionId(req));
  const productId = Number(req.body.productId);

  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ message: 'Valid productId is required' });
    return;
  }

  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ message: 'Dish not found' });
    return;
  }

  const alreadySaved = wishlist.includes(productId);
  if (!alreadySaved) {
    wishlist.push(productId);
    saveDb(db);
  }

  const idSet = new Set(wishlist);
  res.status(alreadySaved ? 200 : 201).json({
    added: !alreadySaved,
    message: alreadySaved
      ? `${product.name} is already in your favorites.`
      : `${product.name} saved to your favorites!`,
    count: wishlist.length,
    productIds: wishlist,
    products: db.products.filter((p) => idSet.has(p.id)),
  });
});

cartRouter.delete('/wishlist/:productId', (req: Request, res: Response) => {
  const db = loadDb();
  const sessionId = getSessionId(req);
  const wishlist = getWishlist(db, sessionId);
  const productId = Number(req.params.productId);
  const next = wishlist.filter((id) => id !== productId);

  if (next.length === wishlist.length) {
    res.status(404).json({ message: 'Dish not found in favorites' });
    return;
  }

  db.wishlistSessions[sessionId] = next;
  saveDb(db);
  const idSet = new Set(next);
  res.json({
    removedProductId: productId,
    count: next.length,
    productIds: next,
    products: db.products.filter((p) => idSet.has(p.id)),
  });
});

cartRouter.delete('/wishlist', (req: Request, res: Response) => {
  const db = loadDb();
  const sessionId = getSessionId(req);
  db.wishlistSessions[sessionId] = [];
  saveDb(db);
  res.json({ count: 0, productIds: [], products: [] });
});
