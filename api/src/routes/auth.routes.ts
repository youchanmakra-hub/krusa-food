import { Request, Response, Router } from 'express';
import {
  createToken,
  hashPassword,
  requireAuth,
  toPublicUser,
  verifyPassword,
} from '../auth';
import { isValidEmail } from '../constants';
import { loadDb, saveDb } from '../store';
import { User } from '../types';

export const authRouter = Router();

authRouter.post('/register', (req: Request, res: Response) => {
  const db = loadDb();
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (fullName.length < 2) {
    res.status(400).json({ message: 'Full name must be at least 2 characters.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ message: 'Password must be at least 6 characters.' });
    return;
  }

  const emailTaken = db.users.some((u) => u.email.toLowerCase() === email);
  if (emailTaken) {
    res.status(409).json({ message: 'An account with this email already exists.' });
    return;
  }

  const newUser: User = {
    id: `usr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    fullName,
    email,
    passwordHash: hashPassword(password),
    role: 'customer',
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  saveDb(db);

  const publicUser = toPublicUser(newUser);
  res.status(201).json({ token: createToken(publicUser), user: publicUser });
});

authRouter.post('/login', (req: Request, res: Response) => {
  const db = loadDb();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' });
    return;
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ message: 'Invalid email or password.' });
    return;
  }

  const publicUser = toPublicUser(user);
  res.json({ token: createToken(publicUser), user: publicUser });
});

authRouter.post('/admin/login', (req: Request, res: Response) => {
  const db = loadDb();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required.' });
    return;
  }

  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ message: 'Invalid administrator credentials.' });
    return;
  }
  if (user.role !== 'admin') {
    res.status(403).json({
      message: 'Access denied. This portal is restricted to administrator accounts.',
    });
    return;
  }

  const publicUser = toPublicUser(user);
  res.json({ token: createToken(publicUser), user: publicUser });
});

authRouter.get('/me', requireAuth, (req: Request, res: Response) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user?.id);
  if (!user) {
    res.status(401).json({ message: 'User account not found.' });
    return;
  }
  res.json({ user: toPublicUser(user) });
});
