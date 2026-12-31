import { Request, Response, Router } from 'express';
import { requireAdmin, requireAuth } from '../auth';
import {
  DEFAULT_DISH_IMAGE,
  FOOD_CATEGORIES,
  formatShortDate,
  isValidEmail,
  toStringList,
} from '../constants';
import { loadDb, saveDb } from '../store';
import { Product, ProductCategory, ProductReview } from '../types';

export const productsRouter = Router();

interface ValidationResult {
  error?: string;
  fields?: Partial<Product>;
}

function isAllowedCategory(value: string): value is ProductCategory {
  return (FOOD_CATEGORIES as readonly string[]).includes(value);
}

function validateProductPayload(body: Record<string, unknown>, isCreate: boolean): ValidationResult {
  const fields: Partial<Product> = {};

  if (isCreate || body.name !== undefined) {
    const name = String(body.name ?? '').trim();
    if (!name) return { error: 'Dish name is required.' };
    fields.name = name;
  }

  if (isCreate || body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0) {
      return { error: 'Price must be a number greater than 0.' };
    }
    fields.price = Number(price.toFixed(2));
  }

  if (isCreate || body.category !== undefined) {
    const rawCat = body.category !== undefined ? String(body.category).trim().toLowerCase() : 'burgers';
    if (!isAllowedCategory(rawCat)) {
      return { error: `Category must be one of: ${FOOD_CATEGORIES.join(', ')}` };
    }
    fields.category = rawCat;
  }

  if (body.rating !== undefined) {
    const rating = Number(body.rating);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return { error: 'Rating must be a number between 1 and 5.' };
    }
    fields.rating = Number(rating.toFixed(1));
  }

  if (body.image !== undefined) {
    fields.image = String(body.image).trim() || DEFAULT_DISH_IMAGE;
  }
  if (Array.isArray(body.gallery)) fields.gallery = toStringList(body.gallery);
  if (body.shortDescription !== undefined) {
    fields.shortDescription = String(body.shortDescription).trim();
  }
  if (body.description !== undefined) fields.description = String(body.description).trim();
  if (Array.isArray(body.colors)) fields.colors = toStringList(body.colors);
  if (Array.isArray(body.sizes)) fields.sizes = toStringList(body.sizes);
  if (Array.isArray(body.tags)) fields.tags = toStringList(body.tags);
  if (body.sku !== undefined) fields.sku = String(body.sku).trim();
  if (body.weight !== undefined) fields.weight = String(body.weight).trim();
  if (body.dimensions !== undefined) fields.dimensions = String(body.dimensions).trim();
  if (body.materials !== undefined) fields.materials = String(body.materials).trim();
  if (body.popularity !== undefined && Number.isFinite(Number(body.popularity))) {
    fields.popularity = Number(body.popularity);
  }
  if (body.isNew !== undefined) fields.isNew = Boolean(body.isNew);
  if (body.isBestSeller !== undefined) fields.isBestSeller = Boolean(body.isBestSeller);
  if (body.isFeatured !== undefined) fields.isFeatured = Boolean(body.isFeatured);
  if (body.isSale !== undefined) fields.isSale = Boolean(body.isSale);

  return { fields };
}

function matchesPriceRange(price: number, range: string): boolean {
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

productsRouter.get('/categories', (_req: Request, res: Response) => {
  const db = loadDb();
  const categories = Array.from(new Set([...FOOD_CATEGORIES, ...db.products.map((p) => p.category)]));
  res.json(categories);
});

productsRouter.get('/products', (req: Request, res: Response) => {
  const db = loadDb();
  const category = String(req.query.category || 'all').toLowerCase();
  const search = String(req.query.search || '').trim().toLowerCase();
  const option = String(req.query.color || '').trim().toLowerCase();
  const tag = String(req.query.tag || '').trim().toLowerCase();
  const priceRange = String(req.query.priceRange || 'all');
  const sort = String(req.query.sort || 'default');

  let result = db.products.filter((product) => {
    if (category !== 'all' && product.category.toLowerCase() !== category) return false;
    if (option && !product.colors.some((c) => c.toLowerCase() === option)) return false;
    if (tag && !product.tags.some((t) => t.toLowerCase() === tag)) return false;
    if (!matchesPriceRange(product.price, priceRange)) return false;

    if (search) {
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
      if (!haystack.includes(search)) return false;
    }

    return true;
  });

  switch (sort) {
    case 'popularity':
      result = [...result].sort((a, b) => b.popularity - a.popularity);
      break;
    case 'rating':
      result = [...result].sort((a, b) => b.rating - a.rating);
      break;
    case 'newness':
      result = [...result].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || b.id - a.id);
      break;
    case 'price-asc':
      result = [...result].sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      result = [...result].sort((a, b) => b.price - a.price);
      break;
  }

  res.json(result);
});

productsRouter.get('/products/:id', (req: Request, res: Response) => {
  const db = loadDb();
  const product = db.products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    res.status(404).json({ message: 'Dish not found' });
    return;
  }
  res.json(product);
});

productsRouter.post('/products', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const { error, fields } = validateProductPayload(req.body, true);
  if (error || !fields) {
    res.status(400).json({ message: error || 'Invalid dish data.' });
    return;
  }

  const db = loadDb();
  const nextId = db.products.length > 0 ? Math.max(...db.products.map((p) => p.id)) + 1 : 1;
  const category = fields.category!;
  const image = fields.image || DEFAULT_DISH_IMAGE;
  const shortDescription =
    fields.shortDescription || `Freshly prepared ${category} dish from Krusa Food.`;

  const newProduct: Product = {
    id: nextId,
    name: fields.name!,
    price: fields.price!,
    category,
    image,
    gallery: fields.gallery?.length ? fields.gallery : [image],
    shortDescription,
    description: fields.description || shortDescription,
    colors: fields.colors?.length ? fields.colors : ['Original'],
    sizes: fields.sizes?.length ? fields.sizes : ['Regular', 'Large'],
    tags: fields.tags?.length ? fields.tags : ['Signature'],
    sku: fields.sku || `CK-${category.slice(0, 2).toUpperCase()}-${String(nextId).padStart(2, '0')}`,
    weight: fields.weight || '300 g',
    dimensions: fields.dimensions || '15–20 mins',
    materials: fields.materials || 'Fresh kitchen ingredients',
    rating: fields.rating ?? 4.7,
    popularity: fields.popularity ?? 85,
    isNew: fields.isNew ?? true,
    isBestSeller: Boolean(fields.isBestSeller),
    isFeatured: Boolean(fields.isFeatured),
    isSale: Boolean(fields.isSale),
  };

  db.products.push(newProduct);
  saveDb(db);
  res.status(201).json(newProduct);
});

productsRouter.put('/products/:id', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const { error, fields } = validateProductPayload(req.body, false);
  if (error || !fields) {
    res.status(400).json({ message: error || 'Invalid dish data.' });
    return;
  }

  const db = loadDb();
  const id = Number(req.params.id);
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).json({ message: 'Dish not found' });
    return;
  }

  const existing = db.products[index];
  const updated: Product = {
    ...existing,
    ...fields,
  };
  if (fields.image && !fields.gallery?.length) {
    updated.gallery = [fields.image, ...existing.gallery.filter((g) => g !== fields.image)].slice(0, 3);
  }

  db.products[index] = updated;
  saveDb(db);
  res.json(updated);
});

productsRouter.delete('/products/:id', requireAuth, requireAdmin, (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  if (db.products.length === before) {
    res.status(404).json({ message: 'Dish not found' });
    return;
  }

  delete db.reviews[id];
  for (const sessionId of Object.keys(db.cartSessions)) {
    db.cartSessions[sessionId] = db.cartSessions[sessionId].filter((item) => item.productId !== id);
  }
  for (const sessionId of Object.keys(db.wishlistSessions)) {
    db.wishlistSessions[sessionId] = db.wishlistSessions[sessionId].filter((wId) => wId !== id);
  }

  saveDb(db);
  res.json({ deleted: true, id });
});

productsRouter.get('/products/:id/reviews', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  if (!db.products.some((p) => p.id === id)) {
    res.status(404).json({ message: 'Dish not found' });
    return;
  }
  res.json(db.reviews[id] ?? []);
});

productsRouter.post('/products/:id/reviews', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  if (!db.products.some((p) => p.id === id)) {
    res.status(404).json({ message: 'Dish not found' });
    return;
  }

  const author = String(req.body.author || '').trim();
  const email = String(req.body.email || '').trim();
  const comment = String(req.body.comment || '').trim();

  if (!author || !email || !comment) {
    res.status(400).json({ message: 'author, email, and comment are required' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }

  let rating = 5;
  if (req.body.rating !== undefined) {
    const parsed = Number(req.body.rating);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 5) {
      res.status(400).json({ message: 'rating must be a number between 1 and 5' });
      return;
    }
    rating = Math.round(parsed);
  }

  const review: ProductReview = {
    id: `rev-${Date.now()}`,
    author,
    email,
    rating,
    comment,
    date: formatShortDate(),
  };

  db.reviews[id] = [review, ...(db.reviews[id] ?? [])];
  saveDb(db);
  res.status(201).json(review);
});
