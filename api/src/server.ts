import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { authRouter } from './routes/auth.routes';
import { cartRouter } from './routes/cart.routes';
import { contentRouter } from './routes/content.routes';
import { ordersRouter } from './routes/orders.routes';
import { productsRouter } from './routes/products.routes';
import { swaggerDocument } from './swagger';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_URL = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '';

const swaggerSpec = {
  ...swaggerDocument,
  servers: [
    {
      url: PUBLIC_URL || '/',
      description: PUBLIC_URL ? 'Production Server' : 'Current Server',
    },
  ],
};

const defaultOrigins = [
  'http://localhost:4200',
  'http://127.0.0.1:4200',
  `http://localhost:${PORT}`,
  `http://127.0.0.1:${PORT}`,
  'https://guessacc.github.io',
  'https://youchanmakra-hub.github.io',
];
const extraOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: Array.from(new Set([...defaultOrigins, ...extraOrigins])),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Coza-Session'],
  })
);
app.use(express.json());
app.use((req: Request, _res: Response, next: NextFunction) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    req.body = {};
  }
  next();
});

app.get('/swagger.json', (_req: Request, res: Response) => {
  res.json(swaggerSpec);
});
app.use(
  '/swagger',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  })
);
app.get('/', (_req: Request, res: Response) => {
  res.redirect('/swagger');
});

app.get('/api/health', (req: Request, res: Response) => {
  const baseUrl = PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
  res.json({
    status: 'ok',
    service: 'Krusa Food API',
    swagger: `${baseUrl}/swagger`,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRouter);
app.use('/api', productsRouter);
app.use('/api', cartRouter);
app.use('/api', ordersRouter);
app.use('/api', contentRouter);

app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

app.use(
  (
    err: Error & { status?: number; type?: string },
    _req: Request,
    res: Response,
    _next: NextFunction
  ) => {
    if (err.type === 'entity.parse.failed') {
      res.status(400).json({ message: 'Invalid JSON payload.' });
      return;
    }
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
  }
);

app.listen(PORT, () => {
  console.log(`Krusa Food API running at http://localhost:${PORT}`);
  console.log(`Swagger UI available at http://localhost:${PORT}/swagger`);
});
