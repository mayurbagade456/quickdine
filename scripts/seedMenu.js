require('dotenv').config();
const mongoose = require('mongoose');
const MenuItem = require('../backend/models/MenuItem');

const MENU_ITEMS = [
  {
    name: 'Gourmet Burger',
    description: 'Juicy beef patty with cheddar, fresh lettuce, and tomato on a brioche bun.',
    price: 12.99,
    image: 'http://localhost:5173/src/assets/images/burger.png',
    category: 'Main'
  },
  {
    name: 'Pepperoni Pizza',
    description: 'Classic pepperoni with mozzarella and our signature tomato sauce.',
    price: 14.99,
    image: 'http://localhost:5173/src/assets/images/pizza.png',
    category: 'Pizza'
  },
  {
    name: 'Creamy Alfredo',
    description: 'Fettuccine pasta tossed in a rich parmesan cream sauce.',
    price: 11.99,
    image: 'http://localhost:5173/src/assets/images/pasta.png',
    category: 'Pasta'
  },
  {
    name: 'Caesar Salad',
    description: 'Crisp romaine lettuce, croutons, parmesan, and caesar dressing.',
    price: 8.99,
    image: 'http://localhost:5173/src/assets/images/salad.png',
    category: 'Salad'
  }
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    for (const item of MENU_ITEMS) {
      const exists = await MenuItem.findOne({ name: item.name });
      if (exists) {
        console.log('Skipping existing:', item.name);
        continue;
      }
      const mi = new MenuItem(item);
      await mi.save();
      console.log('Seeded:', item.name);
    }

    console.log('Seeding complete');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
})();
