import { BlogPost } from '../models/blog.model';

export const BLOG_POSTS_DATA: BlogPost[] = [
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

export const BLOG_CATEGORIES = [
  'Kitchen Stories',
  'Recipes',
  'Drinks',
  'Guides',
];

export const BLOG_ARCHIVES = [
  { label: 'December 2026', count: 3 },
];
