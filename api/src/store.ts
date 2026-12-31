import fs from 'fs';
import path from 'path';
import { hashPassword } from './auth';
import { BlogPost, CartItem, DatabaseSchema, Product, User } from './types';

const DB_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

export const SEED_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Classic Double Smash Burger',
    price: 11.9,
    category: 'burgers',
    image: 'images/food/burger-smash.jpg',
    gallery: ['images/food/burger-smash.jpg', 'images/food/hero-feast.jpg'],
    shortDescription:
      'Two seared beef patties with melted cheddar, caramelized onions, house sauce, and toasted brioche.',
    description:
      'Hand-pressed dry-aged beef patties smashed crisp on a flat-top griddle, layered with aged cheddar, sweet caramelized onions, dill pickles, and smoky kitchen sauce inside a butter-toasted brioche bun. Served with skin-on fries.',
    colors: ['Original', 'Spicy', 'Extra Cheese'],
    sizes: ['Regular', 'Large'],
    tags: ['Signature', 'Chef Pick', 'Combo'],
    sku: 'CK-BG-01',
    weight: '340 g',
    dimensions: '15–20 mins',
    materials: 'Beef, Cheddar, Brioche, Caramelized Onion, House Sauce',
    rating: 4.9,
    popularity: 98,
    isBestSeller: true,
    isFeatured: true,
  },
  {
    id: 2,
    name: 'Crispy Buttermilk Chicken Burger',
    price: 10.5,
    category: 'burgers',
    image: 'images/food/hero-feast.jpg',
    gallery: ['images/food/hero-feast.jpg', 'images/food/burger-smash.jpg'],
    shortDescription:
      'Crunchy buttermilk-brined chicken thigh with purple slaw, house pickles, and chili mayo.',
    description:
      'Overnight buttermilk-brined chicken thigh dredged in seasoned flour and fried golden to order. Topped with crisp purple cabbage slaw, tangy bread-and-butter pickles, and roasted garlic chili mayo on toasted brioche.',
    colors: ['Original', 'Spicy', 'Extra Cheese'],
    sizes: ['Regular', 'Large'],
    tags: ['Signature', 'Spicy', 'Combo'],
    sku: 'CK-BG-02',
    weight: '320 g',
    dimensions: '15–20 mins',
    materials: 'Chicken Thigh, Buttermilk, Slaw, Pickles, Chili Mayo',
    rating: 4.8,
    popularity: 94,
    isBestSeller: true,
    isNew: true,
  },
  {
    id: 3,
    name: 'Truffle Mushroom Swiss Burger',
    price: 13.5,
    category: 'burgers',
    image: 'images/food/burger-smash.jpg',
    gallery: ['images/food/burger-smash.jpg', 'images/food/hero-feast.jpg'],
    shortDescription:
      'Savory seared patty crowned with roasted garlic mushrooms, melted Swiss, and truffle aioli.',
    description:
      'Rich umami meets classic diner comfort. Sautéed cremini and shiitake mushrooms folded with thyme, melted Emmental Swiss, crisp baby arugula, and black truffle aioli on a warm brioche bun.',
    colors: ['Original', 'Vegetarian', 'Extra Cheese'],
    sizes: ['Regular', 'Large'],
    tags: ['Chef Pick', 'Signature'],
    sku: 'CK-BG-03',
    weight: '355 g',
    dimensions: '18–22 mins',
    materials: 'Beef or Mushroom Patty, Swiss Cheese, Truffle Aioli, Arugula',
    rating: 4.7,
    popularity: 88,
    isFeatured: true,
  },
  {
    id: 4,
    name: 'Wood-Fired Margherita',
    price: 13.9,
    category: 'pizza',
    image: 'images/food/pizza-margherita.jpg',
    gallery: ['images/food/pizza-margherita.jpg', 'images/food/hero-pizza.jpg'],
    shortDescription:
      'Blistered sourdough crust topped with San Marzano tomatoes, fresh mozzarella, and sweet basil.',
    description:
      'Fermented 48 hours for a light, airy char. Finished in a stone deck oven with crushed San Marzano tomatoes, fior di latte mozzarella, extra-virgin olive oil, flaky sea salt, and torn garden basil.',
    colors: ['Original', 'Vegetarian', 'Extra Cheese'],
    sizes: ['Medium 10"', 'Large 12"'],
    tags: ['Vegetarian', 'Signature', 'Chef Pick'],
    sku: 'CK-PZ-04',
    weight: '420 g',
    dimensions: '15–20 mins',
    materials: 'Sourdough Dough, San Marzano Tomato, Mozzarella, Basil',
    rating: 4.9,
    popularity: 97,
    isBestSeller: true,
    isFeatured: true,
  },
  {
    id: 5,
    name: 'Hot Honey Pepperoni Pizza',
    price: 15.9,
    category: 'pizza',
    image: 'images/food/hero-pizza.jpg',
    gallery: ['images/food/hero-pizza.jpg', 'images/food/pizza-margherita.jpg'],
    shortDescription:
      'Crisped pepperoni cups, melted mozzarella, chili flakes, and a drizzle of wildflower hot honey.',
    description:
      'Our bestselling wood-fired pie loaded with artisan pepperoni cups that crisp at the edges, bright tomato passata, low-moisture mozzarella, and a finishing drizzle of chili-infused wildflower honey.',
    colors: ['Original', 'Spicy', 'Extra Cheese'],
    sizes: ['Medium 10"', 'Large 12"'],
    tags: ['Spicy', 'Signature', 'Combo'],
    sku: 'CK-PZ-05',
    weight: '460 g',
    dimensions: '15–20 mins',
    materials: 'Sourdough Dough, Pepperoni, Mozzarella, Chili Hot Honey',
    rating: 4.9,
    popularity: 99,
    isBestSeller: true,
    isNew: true,
  },
  {
    id: 6,
    name: 'Four Cheese & Roasted Garlic Pizza',
    price: 14.9,
    category: 'pizza',
    image: 'images/food/pizza-margherita.jpg',
    gallery: ['images/food/pizza-margherita.jpg', 'images/food/hero-pizza.jpg'],
    shortDescription:
      'Creamy white pie with mozzarella, gorgonzola, parmesan, ricotta, and sweet roasted garlic.',
    description:
      'Slow-roasted garlic cloves spread across blistered sourdough, blanketed with four artisanal cheeses, cracked black pepper, and fresh oregano leaves.',
    colors: ['Vegetarian', 'Extra Cheese', 'Original'],
    sizes: ['Medium 10"', 'Large 12"'],
    tags: ['Vegetarian', 'Chef Pick'],
    sku: 'CK-PZ-06',
    weight: '440 g',
    dimensions: '18–22 mins',
    materials: 'Mozzarella, Gorgonzola, Parmesan, Ricotta, Roasted Garlic',
    rating: 4.6,
    popularity: 86,
    isSale: true,
  },
  {
    id: 7,
    name: 'Rich Tonkotsu Ramen',
    price: 12.5,
    category: 'noodles',
    image: 'images/food/hero-noodles.jpg',
    gallery: ['images/food/hero-noodles.jpg', 'images/food/hero-feast.jpg'],
    shortDescription:
      '12-hour pork bone broth with springy noodles, braised chashu, jammy egg, and scallions.',
    description:
      'Silky slow-simmered pork bone broth layered with tare soy, garlic oil, wavy wheat noodles, seared chashu pork belly, marinated ajitama egg, bamboo shoots, roasted nori, and crisp scallions.',
    colors: ['Original', 'Spicy'],
    sizes: ['Regular', 'Large'],
    tags: ['Signature', 'Chef Pick'],
    sku: 'CK-ND-07',
    weight: '520 g',
    dimensions: '12–18 mins',
    materials: 'Tonkotsu Broth, Wheat Noodles, Chashu Pork, Soft-Boiled Egg, Nori',
    rating: 4.9,
    popularity: 96,
    isBestSeller: true,
    isFeatured: true,
  },
  {
    id: 8,
    name: 'Wok-Charred Prawn Pad Thai',
    price: 11.8,
    category: 'noodles',
    image: 'images/food/hero-noodles.jpg',
    gallery: ['images/food/hero-noodles.jpg'],
    shortDescription:
      'Smoky rice noodles tossed with seared prawns, tamarind glaze, crushed peanuts, and lime.',
    description:
      'Stir-fried over high flame in a seasoned carbon-steel wok with flat rice noodles, plump tiger prawns, egg, crisp bean sprouts, garlic chives, roasted peanuts, and our tangy house tamarind sauce.',
    colors: ['Original', 'Spicy', 'Vegetarian'],
    sizes: ['Regular', 'Large'],
    tags: ['Signature', 'Combo'],
    sku: 'CK-ND-08',
    weight: '410 g',
    dimensions: '12–15 mins',
    materials: 'Rice Noodles, Tiger Prawns, Tamarind, Peanuts, Bean Sprouts',
    rating: 4.8,
    popularity: 92,
    isBestSeller: true,
    isNew: true,
  },
  {
    id: 9,
    name: 'Spicy Dan Dan Sesame Noodles',
    price: 10.9,
    category: 'noodles',
    image: 'images/food/hero-noodles.jpg',
    gallery: ['images/food/hero-noodles.jpg'],
    shortDescription:
      'Hand-pulled style noodles coated in toasted sesame chili oil, crispy greens, and savory crumble.',
    description:
      'Bold, nutty, and aromatic. Chewy wheat noodles tossed with roasted sesame paste, Sichuan chili crisp, soy-glazed shiitake crumble, blanched bok choy, and crushed toasted peanuts.',
    colors: ['Spicy', 'Vegetarian', 'Original'],
    sizes: ['Regular', 'Large'],
    tags: ['Spicy', 'Vegetarian'],
    sku: 'CK-ND-09',
    weight: '390 g',
    dimensions: '10–15 mins',
    materials: 'Wheat Noodles, Sesame Paste, Chili Crisp, Shiitake, Bok Choy',
    rating: 4.7,
    popularity: 89,
    isSale: true,
  },
  {
    id: 10,
    name: 'Iced Ceremonial Matcha Latte',
    price: 4.9,
    category: 'drinks',
    image: 'images/food/drink-matcha.jpg',
    gallery: ['images/food/drink-matcha.jpg', 'images/food/hero-feast.jpg'],
    shortDescription:
      'First-harvest Uji matcha hand-whisked over silky chilled milk with balanced sweetness.',
    description:
      'Vibrant stone-ground Japanese matcha whisked to a velvet microfoam and poured over crystal ice and creamy fresh milk. Naturally energizing with earthy sweetness and zero bitterness.',
    colors: ['Iced', 'Less Sweet', 'Original'],
    sizes: ['Regular 16oz', 'Large 22oz'],
    tags: ['Vegetarian', 'Signature', 'Combo'],
    sku: 'CK-DR-10',
    weight: '470 ml',
    dimensions: '3–5 mins',
    materials: 'Uji Matcha, Fresh Milk, Organic Cane Syrup, Ice',
    rating: 4.8,
    popularity: 95,
    isBestSeller: true,
    isFeatured: true,
  },
  {
    id: 11,
    name: 'Brown Sugar Espresso Shaker',
    price: 4.5,
    category: 'drinks',
    image: 'images/food/drink-matcha.jpg',
    gallery: ['images/food/drink-matcha.jpg'],
    shortDescription:
      'Double shot of dark-roast espresso shaken over ice with caramelized brown sugar and cream.',
    description:
      'Single-origin espresso pulled fresh and vigorously shaken with muscovado brown sugar, a hint of cinnamon, and chilled milk for a velvety layered finish.',
    colors: ['Iced', 'Less Sweet', 'Original'],
    sizes: ['Regular 16oz', 'Large 22oz'],
    tags: ['Signature', 'Chef Pick'],
    sku: 'CK-DR-11',
    weight: '450 ml',
    dimensions: '3–5 mins',
    materials: 'Double Espresso, Brown Sugar, Cold Milk, Ice',
    rating: 4.7,
    popularity: 90,
    isNew: true,
  },
  {
    id: 12,
    name: 'Sparkling Yuzu Berry Fizz',
    price: 4.2,
    category: 'drinks',
    image: 'images/food/drink-matcha.jpg',
    gallery: ['images/food/drink-matcha.jpg'],
    shortDescription:
      'Crisp chilled soda brightened with aromatic yuzu citrus, muddled berries, and fresh mint.',
    description:
      'A sparkling caffeine-free refresher pairing bright Japanese yuzu juice, house strawberry-hibiscus syrup, club soda, and crushed ice—built to cut through burgers and spicy noodles.',
    colors: ['Iced', 'Less Sweet'],
    sizes: ['Regular 16oz', 'Large 22oz'],
    tags: ['Vegetarian', 'Combo'],
    sku: 'CK-DR-12',
    weight: '480 ml',
    dimensions: '2–4 mins',
    materials: 'Yuzu Juice, Berry Compote, Sparkling Water, Fresh Mint',
    rating: 4.6,
    popularity: 84,
    isSale: true,
  },
  {
    id: 13,
    name: 'Molten Dark Chocolate Lava Cake',
    price: 6.9,
    category: 'desserts',
    image: 'images/food/dessert-lava.jpg',
    gallery: ['images/food/dessert-lava.jpg'],
    shortDescription:
      'Warm 70% dark chocolate sponge with a flowing ganache center and vanilla bean ice cream.',
    description:
      'Baked to order so the center stays gloriously molten. Served warm alongside a scoop of Madagascar vanilla bean ice cream and fresh seasonal berries.',
    colors: ['Original', 'Vegetarian'],
    sizes: ['Single', 'Box of 2'],
    tags: ['Signature', 'Chef Pick', 'Vegetarian'],
    sku: 'CK-DS-13',
    weight: '185 g',
    dimensions: '10–12 mins',
    materials: '70% Dark Chocolate, Butter, Free-Range Eggs, Vanilla Ice Cream',
    rating: 4.9,
    popularity: 96,
    isBestSeller: true,
    isFeatured: true,
  },
  {
    id: 14,
    name: 'Burnt Basque Cheesecake',
    price: 6.5,
    category: 'desserts',
    image: 'images/food/dessert-lava.jpg',
    gallery: ['images/food/dessert-lava.jpg'],
    shortDescription:
      'Caramelized crust cheesecake with a custardy, melt-in-your-mouth vanilla cream center.',
    description:
      'Baked at high heat for a deeply toasted amber top and silky soft interior. Finished with a light salted caramel drizzle and fresh strawberries.',
    colors: ['Original', 'Vegetarian', 'Less Sweet'],
    sizes: ['Single', 'Box of 2'],
    tags: ['Vegetarian', 'Chef Pick'],
    sku: 'CK-DS-14',
    weight: '170 g',
    dimensions: '5 mins',
    materials: 'Cream Cheese, Heavy Cream, Vanilla Bean, Caramel, Strawberries',
    rating: 4.8,
    popularity: 93,
    isNew: true,
    isFeatured: true,
  },
  {
    id: 15,
    name: 'Matcha Tiramisu Cup',
    price: 5.9,
    category: 'desserts',
    image: 'images/food/dessert-lava.jpg',
    gallery: ['images/food/dessert-lava.jpg'],
    shortDescription:
      'Chilled layers of matcha-soaked ladyfingers and whipped mascarpone cream.',
    description:
      'Our light café twist on a classic Italian dessert. Delicate sponge biscuits steeped in green tea, layered with airy mascarpone mousse, and dusted with ceremonial matcha powder.',
    colors: ['Less Sweet', 'Vegetarian'],
    sizes: ['Single', 'Box of 2'],
    tags: ['Vegetarian', 'Combo'],
    sku: 'CK-DS-15',
    weight: '155 g',
    dimensions: '5 mins',
    materials: 'Mascarpone, Ladyfingers, Uji Matcha, Whipped Cream',
    rating: 4.6,
    popularity: 85,
    isSale: true,
  },
];

export const SEED_BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    title: 'How We Build the Perfect Crispy Smash Burger Crust',
    image: 'images/food/burger-smash.jpg',
    day: '18',
    monthYear: 'Dec 2026',
    archiveKey: 'December 2026',
    author: 'Chef Sopanha',
    categories: ['Kitchen Stories', 'Guides'],
    tags: ['Signature', 'Chef Pick', 'Combo'],
    excerpt:
      'From 80/20 chuck blend and cast-iron heat to butter-toasted brioche, here is what makes every smash burger crisp on the outside and juicy inside.',
    paragraphs: [
      'A great smash burger relies on heat, restraint, and good beef. We grind a balanced 80/20 blend chilled just before hitting the griddle so the fat renders gradually while the edges lace and caramelize.',
      'Pressing firmly within the first ten seconds maximizes contact with the flat-top for that unmistakable Maillard crust. Wait until the juices rise before flipping once and draping aged cheddar on top.',
      'Finally, a lightly griddled brioche bun holds up against melted cheese, caramelized onions, and house sauce—so the last bite tastes just as balanced as the first.',
    ],
    initialComments: [
      {
        id: 'c-101',
        author: 'Sophia Chan',
        email: 'sophia@example.com',
        content: 'Adding caramelized onions right into the crust is seriously next level!',
        date: 'Dec 20, 2026',
      },
    ],
  },
  {
    id: 2,
    title: 'Why 48-Hour Cold Fermentation Changes Pizza Dough',
    image: 'images/food/pizza-margherita.jpg',
    day: '12',
    monthYear: 'Dec 2026',
    archiveKey: 'December 2026',
    author: 'Chef Sopanha',
    categories: ['Recipes', 'Kitchen Stories'],
    tags: ['Vegetarian', 'Signature'],
    excerpt:
      'Slow fermentation unlocks natural sweetness, airy blistered crusts, and a lighter slice that stays crisp even after delivery.',
    paragraphs: [
      'Good pizza starts two days before it ever sees an oven. By resting our high-hydration sourdough cold in the fridge for 48 hours, wild yeast develops gentle toasted aromatics and delicate bubbles.',
      'When stretched by hand and baked at blazing heat, the cornicione puffs quickly into crisp, leopard-spotted edges while keeping the center tender.',
      'Pair it with bright San Marzano tomatoes and torn fresh basil, or balance it with spicy pepperoni cups and wildflower hot honey.',
    ],
    initialComments: [
      {
        id: 'c-102',
        author: 'Daniel Kim',
        email: 'daniel@example.com',
        content: 'The hot honey pepperoni has been our Friday night staple all month.',
        date: 'Dec 14, 2026',
      },
    ],
  },
  {
    id: 3,
    title: 'Best Iced Drinks to Pair with Spicy Ramen & Wok Noodles',
    image: 'images/food/drink-matcha.jpg',
    day: '04',
    monthYear: 'Dec 2026',
    archiveKey: 'December 2026',
    author: 'Kitchen Team',
    categories: ['Drinks', 'Guides'],
    tags: ['Spicy', 'Vegetarian', 'Combo'],
    excerpt:
      'Cool down the heat from Dan Dan noodles and spicy chicken burgers with bright yuzu fizz, velvety matcha, and brown sugar espresso.',
    paragraphs: [
      'Balancing heat is all about temperature, acidity, and creamy sweetness. Crisp citrus sodas like our Sparkling Yuzu Berry Fizz refresh the palate between bites of wok-charred noodles.',
      'For rich bowls like Tonkotsu Ramen, a chilled ceremonial matcha latte adds an earthy, soothing contrast without overpowering the broth.',
      'Prefer something bolder? Our Brown Sugar Espresso Shaker brings a smooth roasted finish that pairs wonderfully with burnt Basque cheesecake.',
    ],
    initialComments: [],
  },
];

function createSeedUsers(): User[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'usr-admin-1',
      fullName: 'Kitchen Administrator',
      email: 'admin@cozastore.com',
      passwordHash: hashPassword('Admin@123'),
      role: 'admin',
      createdAt: now,
    },
    {
      id: 'usr-cust-1',
      fullName: 'Sokha Lim',
      email: 'customer@cozastore.com',
      passwordHash: hashPassword('Customer@123'),
      role: 'customer',
      createdAt: now,
    },
  ];
}

function ensureDefaultUsers(users: User[]): { users: User[]; changed: boolean } {
  let changed = false;
  const result = [...users];
  const hasAdmin = result.some((u) => u.email.toLowerCase() === 'admin@cozastore.com');
  if (!hasAdmin) {
    result.unshift({
      id: 'usr-admin-1',
      fullName: 'Kitchen Administrator',
      email: 'admin@cozastore.com',
      passwordHash: hashPassword('Admin@123'),
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }
  const hasCustomer = result.some((u) => u.email.toLowerCase() === 'customer@cozastore.com');
  if (!hasCustomer) {
    result.push({
      id: 'usr-cust-1',
      fullName: 'Sokha Lim',
      email: 'customer@cozastore.com',
      passwordHash: hashPassword('Customer@123'),
      role: 'customer',
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }
  return { users: result, changed };
}

const INITIAL_DB: DatabaseSchema = {
  users: createSeedUsers(),
  products: SEED_PRODUCTS,
  reviews: {
    1: [
      {
        id: 'r-1',
        author: 'Ariana Lim',
        email: 'ariana@example.com',
        rating: 5,
        comment: 'The crispy edges on the patties and soft brioche bun are amazing. Arrived hot too!',
        date: 'Dec 15, 2026',
      },
    ],
    4: [
      {
        id: 'r-2',
        author: 'Sokha Lim',
        email: 'sokha@example.com',
        rating: 5,
        comment: 'Best wood-fired crust in town. Fresh basil and mozzarella tasted super fresh.',
        date: 'Dec 19, 2026',
      },
    ],
  },
  blogPosts: SEED_BLOG_POSTS,
  blogComments: {},
  cartSessions: {},
  wishlistSessions: {},
  cart: [],
  wishlist: [],
  orders: [],
  contactMessages: [],
  newsletter: [],
};

export function loadDb(): DatabaseSchema {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
    return structuredClone(INITIAL_DB);
  }

  const raw = fs.readFileSync(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
  const existingUsers = Array.isArray(parsed.users) ? parsed.users : [];
  const { users, changed } = ensureDefaultUsers(existingUsers);

  const db: DatabaseSchema = {
    users,
    products: Array.isArray(parsed.products) ? parsed.products : structuredClone(SEED_PRODUCTS),
    reviews: parsed.reviews && typeof parsed.reviews === 'object' ? parsed.reviews : {},
    blogPosts: Array.isArray(parsed.blogPosts) ? parsed.blogPosts : structuredClone(SEED_BLOG_POSTS),
    blogComments:
      parsed.blogComments && typeof parsed.blogComments === 'object' ? parsed.blogComments : {},
    cartSessions:
      parsed.cartSessions && typeof parsed.cartSessions === 'object' && !Array.isArray(parsed.cartSessions)
        ? (parsed.cartSessions as Record<string, CartItem[]>)
        : {},
    wishlistSessions:
      parsed.wishlistSessions &&
      typeof parsed.wishlistSessions === 'object' &&
      !Array.isArray(parsed.wishlistSessions)
        ? (parsed.wishlistSessions as Record<string, number[]>)
        : {},
    cart: Array.isArray(parsed.cart) ? parsed.cart : [],
    wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : [],
    newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
  };

  if (changed) {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  }

  return db;
}

export function saveDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}
