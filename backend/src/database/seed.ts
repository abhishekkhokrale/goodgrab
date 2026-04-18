import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { config } from 'dotenv';

config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'goodgrab',
  password: process.env.DB_PASSWORD || 'goodgrab_pass',
  database: process.env.DB_NAME || 'goodgrab_db',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();
  console.log('🌱 Seeding database...');

  // Categories
  const categoryRepo = AppDataSource.getRepository('Category');
  const categories = await categoryRepo.save([
    { name: 'Salads', slug: 'salads', sortOrder: 1, isActive: true },
    { name: 'Smoothies', slug: 'smoothies', sortOrder: 2, isActive: true },
    { name: 'Wraps', slug: 'wraps', sortOrder: 3, isActive: true },
    { name: 'Sandwiches', slug: 'sandwiches', sortOrder: 4, isActive: true },
    { name: 'Juices', slug: 'juices', sortOrder: 5, isActive: true },
    { name: 'Yogurts', slug: 'yogurts', sortOrder: 6, isActive: true },
  ]);
  console.log('✅ Categories seeded');

  const [salads, smoothies, wraps, sandwiches, juices, yogurts] = categories;

  // Products
  const productRepo = AppDataSource.getRepository('Product');
  await productRepo.save([
    {
      name: 'Classic Caesar Salad', slug: 'classic-caesar-salad',
      description: 'Crisp romaine lettuce, parmesan, croutons with our signature Caesar dressing.',
      price: 280, originalPrice: 320, stock: 50, isActive: true, isFeatured: true,
      categoryId: salads.id, calories: 320, protein: 12, carbs: 25, fat: 18,
    },
    {
      name: 'Avocado Dates Smoothie', slug: 'avocado-dates-smoothie',
      description: 'Creamy avocado blended with dates, banana and almond milk.',
      price: 220, stock: 30, isActive: true, isFeatured: true,
      categoryId: smoothies.id, calories: 280, protein: 5, carbs: 42, fat: 10,
    },
    {
      name: 'Chicken Tikka Wrap', slug: 'chicken-tikka-wrap',
      description: 'Grilled chicken tikka with fresh veggies and mint chutney in a whole wheat wrap.',
      price: 280, stock: 40, isActive: true, isFeatured: true,
      categoryId: wraps.id, calories: 420, protein: 28, carbs: 45, fat: 12,
    },
    {
      name: 'Chicken Tikka Makhani with Ciabatta', slug: 'chicken-tikka-ciabatta',
      description: 'Slow-cooked chicken tikka makhani served in a toasted ciabatta roll.',
      price: 320, stock: 35, isActive: true, isFeatured: true,
      categoryId: sandwiches.id, calories: 480, protein: 30, carbs: 55, fat: 14,
    },
    {
      name: 'Green Detox Juice', slug: 'green-detox-juice',
      description: 'Cold-pressed spinach, cucumber, apple, ginger and lemon.',
      price: 180, stock: 60, isActive: true, isFeatured: false,
      categoryId: juices.id, calories: 120, protein: 3, carbs: 28, fat: 1,
    },
    {
      name: 'Mixed Berry Yogurt', slug: 'mixed-berry-yogurt',
      description: 'Greek yogurt topped with fresh strawberries, blueberries and honey.',
      price: 160, originalPrice: 180, stock: 45, isActive: true, isFeatured: false,
      categoryId: yogurts.id, calories: 220, protein: 15, carbs: 32, fat: 5,
    },
  ]);
  console.log('✅ Products seeded');

  // Admin user
  const userRepo = AppDataSource.getRepository('User');
  const existing = await userRepo.findOne({ where: { email: 'admin@goodgrab.co.in' } });
  if (!existing) {
    await userRepo.save({
      firstName: 'Admin',
      lastName: 'GoodGrab',
      email: 'admin@goodgrab.co.in',
      password: await bcrypt.hash('Admin@123', 10),
      role: 'admin',
      isActive: true,
    });
    console.log('✅ Admin user created — admin@goodgrab.co.in / Admin@123');
  }

  // Subscription Plans
  const planRepo = AppDataSource.getRepository('SubscriptionPlan');
  await planRepo.save([
    {
      name: 'Weekly', slug: 'weekly', price: 999, duration: 'weekly', durationDays: 7,
      isActive: true, isPopular: false,
      description: 'Fresh meals for 7 days',
      features: ['7 meals per week', 'Free delivery', 'Salads & wraps', 'Cancel anytime'],
    },
    {
      name: 'Monthly', slug: 'monthly', price: 3499, duration: 'monthly', durationDays: 30,
      isActive: true, isPopular: true,
      description: 'Best value for regulars',
      features: ['30 meals per month', 'Free delivery', 'All categories', 'Priority support', 'Cancel anytime'],
    },
    {
      name: 'Corporate', slug: 'corporate', price: 9999, duration: 'monthly', durationDays: 30,
      isActive: true, isPopular: false,
      description: 'For teams & offices',
      features: ['100 meals per month', 'Free delivery', 'Custom menu', 'Dedicated manager', 'Invoice billing'],
    },
  ]);
  console.log('✅ Subscription plans seeded');

  await AppDataSource.destroy();
  console.log('🎉 Seeding complete!');
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
