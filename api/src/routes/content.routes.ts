import { Request, Response, Router } from 'express';
import { requireAdmin, requireAuth } from '../auth';
import { formatShortDate, isValidEmail } from '../constants';
import { loadDb, saveDb } from '../store';
import { BlogComment } from '../types';

export const contentRouter = Router();

// Blog
contentRouter.get('/blog', (req: Request, res: Response) => {
  const db = loadDb();
  const query = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim().toLowerCase();
  const archive = String(req.query.archive || '').trim().toLowerCase();
  const tag = String(req.query.tag || '').trim().toLowerCase();

  const posts = db.blogPosts.filter((post) => {
    if (category && !post.categories.some((c) => c.toLowerCase() === category)) return false;
    if (archive && post.archiveKey.toLowerCase() !== archive) return false;
    if (tag && !post.tags.some((t) => t.toLowerCase() === tag)) return false;
    if (query) {
      const text = [post.title, post.excerpt, ...post.categories, ...post.tags]
        .join(' ')
        .toLowerCase();
      if (!text.includes(query)) return false;
    }
    return true;
  });

  res.json(posts);
});

contentRouter.get('/blog/:id', (req: Request, res: Response) => {
  const db = loadDb();
  const post = db.blogPosts.find((entry) => entry.id === Number(req.params.id));
  if (!post) {
    res.status(404).json({ message: 'Blog post not found' });
    return;
  }
  res.json(post);
});

contentRouter.get('/blog/:id/comments', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  const post = db.blogPosts.find((entry) => entry.id === id);
  if (!post) {
    res.status(404).json({ message: 'Blog post not found' });
    return;
  }
  const saved = db.blogComments[id] ?? [];
  res.json([...saved, ...post.initialComments]);
});

contentRouter.post('/blog/:id/comments', (req: Request, res: Response) => {
  const db = loadDb();
  const id = Number(req.params.id);
  if (!db.blogPosts.some((entry) => entry.id === id)) {
    res.status(404).json({ message: 'Blog post not found' });
    return;
  }

  const author = String(req.body.author || '').trim();
  const email = String(req.body.email || '').trim();
  const content = String(req.body.content || '').trim();
  const website = String(req.body.website || '').trim();

  if (!author || !email || !content) {
    res.status(400).json({ message: 'author, email, and content are required' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ message: 'Please enter a valid email address.' });
    return;
  }

  const comment: BlogComment = {
    id: `bc-${Date.now()}`,
    author,
    email,
    website: website || undefined,
    content,
    date: formatShortDate(),
  };

  db.blogComments[id] = [comment, ...(db.blogComments[id] ?? [])];
  saveDb(db);
  res.status(201).json(comment);
});

// Contact
contentRouter.get('/contact', requireAuth, requireAdmin, (_req: Request, res: Response) => {
  const db = loadDb();
  res.json(db.contactMessages);
});

contentRouter.post('/contact', (req: Request, res: Response) => {
  const db = loadDb();
  const email = String(req.body.email || '').trim();
  const message = String(req.body.message || '').trim();

  if (!isValidEmail(email) || message.length < 5) {
    res.status(400).json({ message: 'Valid email and message (min 5 chars) are required' });
    return;
  }

  const entry = {
    id: `msg-${Date.now()}`,
    email,
    message,
    createdAt: new Date().toISOString(),
  };

  db.contactMessages.unshift(entry);
  saveDb(db);
  res.status(201).json(entry);
});

// Newsletter
contentRouter.post('/newsletter', (req: Request, res: Response) => {
  const db = loadDb();
  const email = String(req.body.email || '').trim().toLowerCase();

  if (!isValidEmail(email)) {
    res.status(400).json({ message: 'Valid email is required' });
    return;
  }

  const exists = db.newsletter.some((sub) => sub.email === email);
  if (!exists) {
    db.newsletter.push({
      email,
      subscribedAt: new Date().toISOString(),
    });
    saveDb(db);
  }

  res.status(201).json({
    subscribed: true,
    email,
    message: exists ? 'You are already subscribed!' : 'Subscribed successfully!',
  });
});
