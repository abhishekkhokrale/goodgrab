import Link from 'next/link';
import { productsApi, categoriesApi } from '@/lib/api';
import ProductCard from '@/components/products/ProductCard';
import { Product, Category } from '@/types';

async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const { data } = await productsApi.getFeatured();
    return data;
  } catch {
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const { data } = await categoriesApi.getAll();
    return data;
  } catch {
    return [];
  }
}

const HERO_CATEGORIES = [
  { label: 'SALAD BOWLS', slug: 'salads' },
  { label: 'SANDWICHES & WRAPS', slug: 'sandwiches' },
  { label: 'YOGURTS', slug: 'yogurts' },
  { label: 'FRUIT BOWLS & FRESH JUICES', slug: 'juices' },
  { label: 'SMOOTHIE', slug: 'smoothies' },
  { label: 'COLD BEVERAGES', slug: 'cold-beverages' },
];

const CATEGORY_EMOJIS: Record<string, string> = {
  salads: '🥗',
  smoothies: '🥤',
  wraps: '🌯',
  sandwiches: '🥪',
  juices: '🍊',
  yogurts: '🫙',
};

export default async function HomePage() {
  const [featured, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden" style={{ minHeight: '520px' }}>
        {/* Background */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0.05) 100%), url(https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1400&q=80)',
          }}
        />

        {/* Vertical "Subscribe Now" tab — left edge */}
        <Link
          href="/subscriptions"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-primary-600 text-white text-xs font-bold tracking-widest uppercase py-3 px-2 writing-mode-vertical"
          style={{ writingMode: 'vertical-rl', transform: 'translateY(-50%) rotate(180deg)' }}
        >
          Subscribe Now
        </Link>

        {/* Main content */}
        <div className="relative z-10 max-w-7xl mx-auto px-10 sm:px-16 lg:px-20 flex items-center"
          style={{ minHeight: '520px' }}>
          <div className="max-w-lg py-16">
            {/* Heading */}
            <h1 className="text-5xl md:text-6xl font-extrabold leading-tight uppercase mb-4">
              <span className="text-white">Freshness In</span>
              <br />
              <span className="text-primary-400">Every Bowl</span>
            </h1>
            <p className="text-gray-200 text-base md:text-lg mb-8 max-w-sm leading-relaxed">
              Power-packed salads made with greens, grains, and goodness.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold px-7 py-3 text-sm uppercase tracking-wider transition-colors"
            >
              Explore Now <span className="text-lg leading-none">›</span>
            </Link>

            {/* Slider dots */}
            <div className="flex gap-2 mt-10">
              <span className="w-6 h-1.5 bg-primary-500 rounded-full" />
              <span className="w-2 h-1.5 bg-white/40 rounded-full" />
              <span className="w-2 h-1.5 bg-white/40 rounded-full" />
            </div>
          </div>
        </div>

        {/* Category tabs — right edge */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-0.5">
          {HERO_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold px-4 py-2.5 text-right transition-colors whitespace-nowrap"
              style={{ minWidth: '170px' }}
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </section>

      {/* ── WHY GOODGRAB STRIP ────────────────────────────────── */}
      <section className="bg-primary-700 text-white py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { icon: '🌿', text: 'Farm Fresh Ingredients' },
              { icon: '⚡', text: 'Ready to Eat' },
              { icon: '🚚', text: 'Fast Delivery' },
              { icon: '❤️', text: 'Love-it Guarantee' },
            ].map((item) => (
              <div key={item.text} className="flex items-center justify-center gap-2 text-sm font-medium">
                <span>{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BROWSE CATEGORIES ─────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold text-gray-900 uppercase tracking-wide">
            Our <span className="text-primary-600">Menu</span>
          </h2>
          <div className="w-16 h-1 bg-primary-600 mx-auto mt-3 rounded" />
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
          {(categories.length > 0
            ? categories
            : ['Salads', 'Smoothies', 'Wraps', 'Sandwiches', 'Juices', 'Yogurts'].map((n, i) => ({
                id: String(i),
                name: n,
                slug: n.toLowerCase(),
                sortOrder: i,
              }))
          ).map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${cat.slug}`}
              className="group flex flex-col items-center gap-3 p-5 rounded-2xl border-2 border-transparent hover:border-primary-500 hover:bg-primary-50 transition-all"
            >
              <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-3xl group-hover:bg-primary-200 transition-colors">
                {CATEGORY_EMOJIS[cat.slug] || '🥗'}
              </div>
              <span className="text-xs font-bold text-gray-700 group-hover:text-primary-700 uppercase tracking-wide text-center">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ─────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-extrabold text-gray-900 uppercase tracking-wide">
                  Featured <span className="text-primary-600">Items</span>
                </h2>
                <div className="w-16 h-1 bg-primary-600 mt-3 rounded" />
              </div>
              <Link
                href="/products"
                className="text-sm font-bold text-primary-600 hover:text-primary-700 uppercase tracking-wide flex items-center gap-1"
              >
                View All <span>›</span>
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── HOW IT WORKS ──────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-gray-900 uppercase tracking-wide">
            How It <span className="text-primary-600">Works</span>
          </h2>
          <div className="w-16 h-1 bg-primary-600 mx-auto mt-3 rounded" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 relative">
          {/* Connector line */}
          <div className="hidden sm:block absolute top-10 left-[12.5%] right-[12.5%] h-0.5 bg-primary-200 z-0" />

          {[
            { step: '01', icon: '🥗', title: 'Browse Menu', desc: 'Pick from fresh salads, smoothies, wraps and more.' },
            { step: '02', icon: '🛒', title: 'Add to Cart', desc: 'Select your favourites and quantities with ease.' },
            { step: '03', icon: '💳', title: 'Pay Securely', desc: 'Checkout with Razorpay — fast and 100% secure.' },
            { step: '04', icon: '🚚', title: 'Fresh Delivery', desc: 'Your order arrives fresh within 2–4 hours.' },
          ].map((item) => (
            <div key={item.step} className="relative z-10 flex flex-col items-center text-center">
              <div className="w-20 h-20 rounded-full bg-primary-100 border-4 border-white shadow flex items-center justify-center text-3xl mb-4">
                {item.icon}
              </div>
              <span className="text-xs font-extrabold text-primary-400 tracking-widest mb-1">{item.step}</span>
              <h3 className="font-bold text-gray-900 mb-1">{item.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SUBSCRIPTION BANNER ───────────────────────────────── */}
      <section
        className="relative py-20 px-4 text-white text-center overflow-hidden"
        style={{
          backgroundImage:
            'linear-gradient(135deg, #166534 0%, #15803d 50%, #16a34a 100%)',
        }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-white/5" />
        <div className="absolute -bottom-10 -right-10 w-56 h-56 rounded-full bg-white/5" />

        <div className="relative z-10 max-w-2xl mx-auto">
          <span className="inline-block bg-white/20 text-white text-xs font-bold px-4 py-1.5 rounded-full mb-5 uppercase tracking-wider">
            Meal Plans
          </span>
          <h2 className="text-4xl font-extrabold uppercase mb-4 leading-tight">
            Start Your Healthy Journey Today
          </h2>
          <p className="text-primary-100 mb-8 text-lg">
            Subscribe to our meal plans and get fresh, nutritious food delivered every day.
          </p>
          <Link
            href="/subscriptions"
            className="inline-block bg-white text-primary-700 font-extrabold px-10 py-3.5 hover:bg-primary-50 transition uppercase tracking-wider text-sm"
          >
            View Subscription Plans
          </Link>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────── */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-extrabold text-gray-900 uppercase tracking-wide">
              What Our <span className="text-primary-600">Customers Say</span>
            </h2>
            <div className="w-16 h-1 bg-primary-600 mx-auto mt-3 rounded" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Priya S.', text: 'GoodGrab has completely changed my lunch routine. The salads are so fresh and filling!', rating: 5 },
              { name: 'Rohit M.', text: 'Best smoothies in the city. Love the avocado dates smoothie — tastes amazing every time.', rating: 5 },
              { name: 'Ananya K.', text: 'The monthly subscription is absolutely worth it. Healthy eating made so convenient!', rating: 5 },
            ].map((t) => (
              <div key={t.name} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <span key={i} className="text-yellow-400 text-lg">★</span>
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">"{t.text}"</p>
                <p className="font-bold text-gray-900 text-sm">{t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
