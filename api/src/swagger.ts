import { FOOD_CATEGORIES, ORDER_STATUSES } from './constants';

const categoryEnum = [...FOOD_CATEGORIES];
const priceRangeEnum = ['all', '0-5', '5-10', '10-15', '15-25', '25+'];

export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Krusa Food API',
    version: '1.0.0',
    description:
      'REST API backend powering the Krusa Food food-ordering Angular application. Protected customer and admin endpoints require a JWT access token from POST /api/auth/login, POST /api/auth/register, or POST /api/auth/admin/login.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: 'Authentication', description: 'Customer and administrator login, registration, and JWT tokens' },
    { name: 'Health', description: 'API health check' },
    { name: 'Menu', description: 'Food categories, menu items, admin CRUD, filtering, sorting, and reviews' },
    { name: 'Cart', description: 'Shopping cart items and quantities' },
    { name: 'Favorites', description: 'Saved favorite dishes' },
    { name: 'Orders', description: 'Food orders, delivery fee calculation, and promo codes' },
    { name: 'Blog', description: 'Kitchen stories and reader comments' },
    { name: 'Engagement', description: 'Contact form and newsletter subscriptions' },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description:
          'Paste the access token returned by POST /api/auth/login, POST /api/auth/register, or POST /api/auth/admin/login.',
      },
    },
    parameters: {
      SessionHeader: {
        name: 'X-Coza-Session',
        in: 'header',
        required: false,
        description:
          'Optional session identifier (20-80 alphanumeric/hyphen chars). Defaults to the shared "anonymous" session.',
        schema: {
          type: 'string',
        },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new customer account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['fullName', 'email', 'password'],
                properties: {
                  fullName: { type: 'string', example: 'Dara Sok' },
                  email: { type: 'string', format: 'email', example: 'dara@example.com' },
                  password: { type: 'string', format: 'password', minLength: 6, example: 'Secret@123' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Customer account created with JWT token and profile' },
          '400': { description: 'Validation error' },
          '409': { description: 'Email already registered' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Sign in with a customer or admin account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'customer@cozastore.com' },
                  password: { type: 'string', format: 'password', example: 'Customer@123' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'JWT token and user profile returned' },
          '400': { description: 'Email and password are required' },
          '401': { description: 'Invalid email or password' },
        },
      },
    },
    '/api/auth/admin/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Sign in as a kitchen administrator',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'admin@cozastore.com' },
                  password: { type: 'string', format: 'password', example: 'Admin@123' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Administrator token and user profile returned' },
          '400': { description: 'Email and password are required' },
          '401': { description: 'Invalid credentials' },
          '403': { description: 'Account is not an administrator' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get the currently signed-in user profile',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Current user profile returned' },
          '401': { description: 'Authentication required or token expired' },
        },
      },
    },
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Check API server health',
        responses: {
          '200': { description: 'Server is healthy' },
        },
      },
    },
    '/api/categories': {
      get: {
        tags: ['Menu'],
        summary: 'List all food categories',
        responses: {
          '200': { description: 'Array of category slugs' },
        },
      },
    },
    '/api/products': {
      get: {
        tags: ['Menu'],
        summary: 'List menu items with optional filtering and sorting',
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string', enum: ['all', ...categoryEnum] } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'color', in: 'query', description: 'Dining option filter (e.g. Spicy, Vegetarian, Iced)', schema: { type: 'string' } },
          { name: 'tag', in: 'query', schema: { type: 'string' } },
          { name: 'priceRange', in: 'query', schema: { type: 'string', enum: priceRangeEnum } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['default', 'popularity', 'rating', 'newness', 'price-asc', 'price-desc'] } },
        ],
        responses: {
          '200': { description: 'List of matching dishes' },
        },
      },
      post: {
        tags: ['Menu'],
        summary: 'Add a new dish to the menu (admin only)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'price'],
                properties: {
                  name: { type: 'string', example: 'Smoky BBQ Bacon Burger' },
                  price: { type: 'number', example: 12.9 },
                  category: { type: 'string', enum: categoryEnum, example: 'burgers' },
                  image: { type: 'string', example: 'images/food/burger-smash.jpg' },
                  gallery: { type: 'array', items: { type: 'string' }, example: ['images/food/burger-smash.jpg'] },
                  shortDescription: { type: 'string', example: 'Chargrilled beef patty with smoky BBQ glaze and crispy onion rings.' },
                  description: { type: 'string', example: 'Served on a warm brioche bun with aged cheddar and house pickles.' },
                  colors: { type: 'array', items: { type: 'string' }, example: ['Original', 'Spicy', 'Extra Cheese'] },
                  sizes: { type: 'array', items: { type: 'string' }, example: ['Regular', 'Large'] },
                  tags: { type: 'array', items: { type: 'string' }, example: ['Signature', 'Chef Pick'] },
                  sku: { type: 'string', example: 'CK-BG-16' },
                  weight: { type: 'string', example: '360 g' },
                  dimensions: { type: 'string', example: '15–20 mins' },
                  materials: { type: 'string', example: 'Beef, Bacon, Cheddar, BBQ Sauce, Brioche' },
                  rating: { type: 'number', minimum: 1, maximum: 5, example: 4.8 },
                  popularity: { type: 'integer', example: 88 },
                  isNew: { type: 'boolean', example: true },
                  isBestSeller: { type: 'boolean', example: false },
                  isFeatured: { type: 'boolean', example: true },
                  isSale: { type: 'boolean', example: false },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Dish created' },
          '400': { description: 'Validation error' },
          '401': { description: 'Authentication required' },
          '403': { description: 'Administrator privileges required' },
        },
      },
    },
    '/api/products/{id}': {
      get: {
        tags: ['Menu'],
        summary: 'Get a dish by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Dish details' },
          '404': { description: 'Dish not found' },
        },
      },
      put: {
        tags: ['Menu'],
        summary: 'Update an existing dish (admin only)',
        security: [{ BearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', example: 'Updated Dish Name' },
                  price: { type: 'number', example: 11.5 },
                  category: { type: 'string', enum: categoryEnum },
                  image: { type: 'string' },
                  gallery: { type: 'array', items: { type: 'string' } },
                  shortDescription: { type: 'string' },
                  description: { type: 'string' },
                  colors: { type: 'array', items: { type: 'string' } },
                  sizes: { type: 'array', items: { type: 'string' } },
                  tags: { type: 'array', items: { type: 'string' } },
                  sku: { type: 'string' },
                  weight: { type: 'string' },
                  dimensions: { type: 'string' },
                  materials: { type: 'string' },
                  rating: { type: 'number', minimum: 1, maximum: 5 },
                  popularity: { type: 'integer' },
                  isNew: { type: 'boolean' },
                  isBestSeller: { type: 'boolean' },
                  isFeatured: { type: 'boolean' },
                  isSale: { type: 'boolean' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Dish updated' },
          '400': { description: 'Validation error' },
          '404': { description: 'Dish not found' },
          '401': { description: 'Authentication required' },
          '403': { description: 'Administrator privileges required' },
        },
      },
      delete: {
        tags: ['Menu'],
        summary: 'Delete a dish by ID (admin only)',
        security: [{ BearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Dish deleted' },
          '404': { description: 'Dish not found' },
          '401': { description: 'Authentication required' },
          '403': { description: 'Administrator privileges required' },
        },
      },
    },
    '/api/products/{id}/reviews': {
      get: {
        tags: ['Menu'],
        summary: 'Get reviews for a dish',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Array of dish reviews' },
          '404': { description: 'Dish not found' },
        },
      },
      post: {
        tags: ['Menu'],
        summary: 'Add a review for a dish',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['author', 'email', 'rating', 'comment'],
                properties: {
                  author: { type: 'string', example: 'Sokha Lim' },
                  email: { type: 'string', format: 'email', example: 'sokha@example.com' },
                  rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
                  comment: { type: 'string', example: 'Arrived piping hot and delicious!' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Created review' },
          '400': { description: 'Validation error' },
          '404': { description: 'Dish not found' },
        },
      },
    },
    '/api/cart': {
      get: {
        tags: ['Cart'],
        summary: 'Get all dishes in the cart',
        parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
        responses: { '200': { description: 'Cart items, itemCount, and subtotal' } },
      },
      post: {
        tags: ['Cart'],
        summary: 'Add a dish to the cart',
        parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['productId'],
                properties: {
                  productId: { type: 'integer', example: 1 },
                  qty: { type: 'integer', minimum: 1, maximum: 99, example: 2 },
                  size: { type: 'string', example: 'Regular' },
                  color: { type: 'string', example: 'Spicy' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Dish added to cart' },
          '400': { description: 'Invalid or missing productId' },
          '404': { description: 'Dish not found' },
        },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Clear the cart',
        parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
        responses: { '200': { description: 'Cart cleared' } },
      },
    },
    '/api/cart/{itemId}': {
      put: {
        tags: ['Cart'],
        summary: 'Update quantity of a cart item',
        parameters: [
          { $ref: '#/components/parameters/SessionHeader' },
          { name: 'itemId', in: 'path', required: true, schema: { type: 'string', example: '1-regular-spicy' } },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['qty'],
                properties: { qty: { type: 'integer', minimum: 1, maximum: 99, example: 3 } },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Cart item updated' },
          '404': { description: 'Cart item not found' },
        },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Remove a dish from the cart',
        parameters: [
          { $ref: '#/components/parameters/SessionHeader' },
          { name: 'itemId', in: 'path', required: true, schema: { type: 'string', example: '1-regular-spicy' } },
        ],
        responses: {
          '200': { description: 'Item removed from cart' },
          '404': { description: 'Cart item not found' },
        },
      },
    },
    '/api/wishlist': {
      get: {
        tags: ['Favorites'],
        summary: 'Get saved favorite dishes',
        parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
        responses: { '200': { description: 'Favorite count, productIds, and dishes' } },
      },
      post: {
        tags: ['Favorites'],
        summary: 'Save a dish to favorites',
        parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['productId'],
                properties: { productId: { type: 'integer', example: 4 } },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Dish saved to favorites' },
          '200': { description: 'Dish already in favorites' },
          '400': { description: 'Invalid productId' },
          '404': { description: 'Dish not found' },
        },
      },
      delete: {
        tags: ['Favorites'],
        summary: 'Clear favorites',
        parameters: [{ $ref: '#/components/parameters/SessionHeader' }],
        responses: { '200': { description: 'Favorites cleared' } },
      },
    },
    '/api/wishlist/{productId}': {
      delete: {
        tags: ['Favorites'],
        summary: 'Remove a dish from favorites',
        parameters: [
          { $ref: '#/components/parameters/SessionHeader' },
          { name: 'productId', in: 'path', required: true, schema: { type: 'integer', example: 4 } },
        ],
        responses: {
          '200': { description: 'Dish removed from favorites' },
          '404': { description: 'Dish not found in favorites' },
        },
      },
    },
    '/api/coupons/validate': {
      post: {
        tags: ['Orders'],
        summary: 'Validate a discount coupon code (SAVE10, WELCOME15, COZA20)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['code'],
                properties: { code: { type: 'string', example: 'SAVE10' } },
              },
            },
          },
        },
        responses: { '200': { description: 'Coupon validation result' } },
      },
    },
    '/api/orders': {
      get: {
        tags: ['Orders'],
        summary: 'List all customer orders (admin only)',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Array of orders' },
          '401': { description: 'Authentication required' },
          '403': { description: 'Administrator privileges required' },
        },
      },
      post: {
        tags: ['Orders'],
        summary: 'Place a food order (free standard delivery at $25+)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['fullName', 'email', 'phone', 'address', 'items'],
                properties: {
                  fullName: { type: 'string', example: 'Sokha Lim' },
                  email: { type: 'string', example: 'sokha@example.com' },
                  phone: { type: 'string', example: '(+855) 12423242' },
                  address: { type: 'string', example: '2004 St, Phnom Penh' },
                  city: { type: 'string', example: 'Phnom Penh' },
                  country: { type: 'string', example: 'Cambodia' },
                  paymentMethod: { type: 'string', enum: ['cod', 'card', 'bank'] },
                  shippingMethod: { type: 'string', enum: ['standard', 'express'] },
                  couponCode: { type: 'string', example: 'SAVE10' },
                  notes: { type: 'string', example: 'Extra napkins please' },
                  items: {
                    type: 'array',
                    items: {
                      type: 'object',
                      required: ['productId', 'qty'],
                      properties: {
                        productId: { type: 'integer', example: 1 },
                        qty: { type: 'integer', example: 2 },
                        size: { type: 'string', example: 'Regular' },
                        color: { type: 'string', example: 'Original' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Order created with server-calculated totals' },
          '400': { description: 'Validation error' },
          '401': { description: 'Authentication required' },
        },
      },
    },
    '/api/orders/my': {
      get: {
        tags: ['Orders'],
        summary: 'List orders placed by the signed-in customer',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Array of customer orders' },
          '401': { description: 'Authentication required' },
        },
      },
    },
    '/api/orders/{orderNumber}': {
      get: {
        tags: ['Orders'],
        summary: 'Track an order by order number',
        security: [{ BearerAuth: [] }],
        parameters: [{ name: 'orderNumber', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Order details' },
          '401': { description: 'Authentication required' },
          '403': { description: 'Not permitted to view this order' },
          '404': { description: 'Order not found' },
        },
      },
    },
    '/api/orders/{orderNumber}/status': {
      put: {
        tags: ['Orders'],
        summary: 'Update an order status (order owner or administrator)',
        security: [{ BearerAuth: [] }],
        parameters: [{ name: 'orderNumber', in: 'path', required: true, schema: { type: 'string', example: 'CK-123456' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: { type: 'string', enum: ORDER_STATUSES },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Order status updated' },
          '400': { description: 'Invalid status' },
          '401': { description: 'Authentication required' },
          '403': { description: 'Not permitted to update this order' },
          '404': { description: 'Order not found' },
        },
      },
    },
    '/api/blog': {
      get: {
        tags: ['Blog'],
        summary: 'List kitchen stories with optional filters',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'archive', in: 'query', schema: { type: 'string' } },
          { name: 'tag', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'Array of blog posts' } },
      },
    },
    '/api/blog/{id}': {
      get: {
        tags: ['Blog'],
        summary: 'Get a blog post by ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Blog post' },
          '404': { description: 'Blog post not found' },
        },
      },
    },
    '/api/blog/{id}/comments': {
      get: {
        tags: ['Blog'],
        summary: 'Get comments for a blog post',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          '200': { description: 'Array of comments' },
          '404': { description: 'Blog post not found' },
        },
      },
      post: {
        tags: ['Blog'],
        summary: 'Post a comment on a blog article',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['author', 'email', 'content'],
                properties: {
                  author: { type: 'string', example: 'Dara' },
                  email: { type: 'string', format: 'email', example: 'dara@example.com' },
                  website: { type: 'string' },
                  content: { type: 'string', example: 'Tried the hot honey tip at home—delicious!' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Created comment' },
          '400': { description: 'Validation error' },
          '404': { description: 'Blog post not found' },
        },
      },
    },
    '/api/contact': {
      get: {
        tags: ['Engagement'],
        summary: 'List submitted contact messages (admin only)',
        security: [{ BearerAuth: [] }],
        responses: {
          '200': { description: 'Array of contact messages' },
          '401': { description: 'Authentication required' },
          '403': { description: 'Administrator privileges required' },
        },
      },
      post: {
        tags: ['Engagement'],
        summary: 'Submit a contact message',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'message'],
                properties: {
                  email: { type: 'string', example: 'customer@example.com' },
                  message: { type: 'string', example: 'Do you cater for office lunches?' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Message received' },
          '400': { description: 'Validation error' },
        },
      },
    },
    '/api/newsletter': {
      post: {
        tags: ['Engagement'],
        summary: 'Subscribe an email to kitchen specials',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: { email: { type: 'string', example: 'subscriber@example.com' } },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Subscribed successfully' },
          '400': { description: 'Invalid email' },
        },
      },
    },
  },
};
