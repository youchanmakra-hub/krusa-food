import { Request, Response, Router } from 'express';
import { requireAdmin, requireAuth } from '../auth';
import {
  COUPONS,
  DELIVERY_CONFIG,
  ORDER_STATUSES,
  clampQty,
  isValidEmail,
} from '../constants';
import { loadDb, saveDb } from '../store';
import { Order, OrderItem, OrderStatus } from '../types';

export const ordersRouter = Router();

ordersRouter.post('/coupons/validate', (req: Request, res: Response) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const discountRate = COUPONS[code] ?? 0;

  if (!discountRate) {
    res.json({
      valid: false,
      code,
      discountRate: 0,
      message: 'Invalid coupon code. Try SAVE10, WELCOME15, or COZA20.',
    });
    return;
  }

  res.json({
    valid: true,
    code,
    discountRate,
    message: `Coupon ${code} applied (${Math.round(discountRate * 100)}% off)!`,
  });
});

ordersRouter.get('/orders', requireAuth, requireAdmin, (_req: Request, res: Response) => {
  const db = loadDb();
  res.json(db.orders);
});

ordersRouter.get('/orders/my', requireAuth, (req: Request, res: Response) => {
  const db = loadDb();
  res.json(db.orders.filter((order) => order.userId === req.user!.id));
});

ordersRouter.get('/orders/:orderNumber', requireAuth, (req: Request, res: Response) => {
  const db = loadDb();
  const target = String(req.params.orderNumber).trim().toUpperCase();
  const order = db.orders.find((entry) => entry.orderNumber.toUpperCase() === target);
  if (!order) {
    res.status(404).json({ message: 'Order not found' });
    return;
  }
  if (req.user!.role !== 'admin' && order.userId !== req.user!.id) {
    res.status(403).json({ message: 'You do not have permission to view this order.' });
    return;
  }
  res.json(order);
});

ordersRouter.put(
  '/orders/:orderNumber/status',
  requireAuth,
  (req: Request, res: Response) => {
    const db = loadDb();
    const target = String(req.params.orderNumber).trim().toUpperCase();
    const status = String(req.body.status || '') as OrderStatus;

    if (!ORDER_STATUSES.includes(status)) {
      res.status(400).json({ message: `Status must be one of: ${ORDER_STATUSES.join(', ')}` });
      return;
    }

    const order = db.orders.find((entry) => entry.orderNumber.toUpperCase() === target);
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }
    if (req.user!.role !== 'admin' && order.userId !== req.user!.id) {
      res.status(403).json({ message: 'You do not have permission to update this order.' });
      return;
    }

    order.status = status;
    saveDb(db);
    res.json(order);
  }
);

ordersRouter.post('/orders', requireAuth, (req: Request, res: Response) => {
  const db = loadDb();
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim();
  const phone = String(req.body.phone || '').trim();
  const address = String(req.body.address || '').trim();
  const city = String(req.body.city || 'Phnom Penh').trim();
  const country = String(req.body.country || 'Cambodia').trim();
  const paymentMethod = (
    ['card', 'cod', 'bank'].includes(req.body.paymentMethod) ? req.body.paymentMethod : 'cod'
  ) as Order['paymentMethod'];
  const shippingMethod = req.body.shippingMethod === 'express' ? 'express' : 'standard';
  const notes = String(req.body.notes || '').trim();
  const couponCode = String(req.body.couponCode || '').trim().toUpperCase();
  const rawItems = Array.isArray(req.body.items) ? req.body.items : [];

  if (!fullName || !email || !phone || !address || rawItems.length === 0) {
    res.status(400).json({ message: 'fullName, email, phone, address, and items are required' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }

  const verifiedItems: OrderItem[] = [];
  for (const item of rawItems) {
    const product = db.products.find((p) => p.id === Number(item.productId));
    if (!product) continue;
    verifiedItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty: clampQty(item.qty),
      size: String(item.size || '').trim(),
      color: String(item.color || '').trim(),
    });
  }

  if (verifiedItems.length === 0) {
    res.status(400).json({ message: 'No valid dishes in order' });
    return;
  }

  const subtotal = verifiedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountRate = COUPONS[couponCode] ?? 0;
  const discount = Number((subtotal * discountRate).toFixed(2));
  const shippingCost =
    shippingMethod === 'express'
      ? DELIVERY_CONFIG.expressFee
      : subtotal >= DELIVERY_CONFIG.freeThreshold
        ? 0
        : DELIVERY_CONFIG.standardFee;
  const total = Number(Math.max(0, subtotal - discount + shippingCost).toFixed(2));

  const order: Order = {
    orderNumber: `CK-${Math.floor(100000 + Math.random() * 900000)}`,
    userId: req.user!.id,
    customerEmail: req.user!.email,
    fullName,
    email,
    phone,
    address,
    city,
    country,
    paymentMethod,
    notes,
    shippingMethod,
    couponCode: discountRate > 0 ? couponCode : '',
    items: verifiedItems,
    subtotal: Number(subtotal.toFixed(2)),
    discount,
    shippingCost,
    total,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  };

  db.orders.unshift(order);
  saveDb(db);
  res.status(201).json(order);
});
