import Link from 'next/link';
import { FiInstagram, FiTwitter, FiFacebook } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-brand-dark text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <h2 className="text-2xl font-bold text-white mb-3">
              Good<span className="text-primary-400">Grab</span>
            </h2>
            <p className="text-sm leading-relaxed text-gray-400">
              Fresh, nutritious food delivered straight to your door. Eat healthy, live better.
            </p>
            <div className="flex gap-4 mt-4">
              <a href="#" className="hover:text-primary-400 transition"><FiInstagram size={20} /></a>
              <a href="#" className="hover:text-primary-400 transition"><FiTwitter size={20} /></a>
              <a href="#" className="hover:text-primary-400 transition"><FiFacebook size={20} /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {[
                { href: '/products', label: 'Menu' },
                { href: '/subscriptions', label: 'Subscriptions' },
                { href: '/how-it-works', label: 'How It Works' },
                { href: '/about', label: 'Our Story' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-primary-400 transition">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-semibold mb-4">Categories</h4>
            <ul className="space-y-2 text-sm">
              {['Salads', 'Smoothies', 'Wraps', 'Sandwiches', 'Juices', 'Yogurts'].map((c) => (
                <li key={c}>
                  <Link
                    href={`/products?category=${c.toLowerCase()}`}
                    className="hover:text-primary-400 transition"
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              {[
                { href: '/contact', label: 'Contact Us' },
                { href: '/faq', label: 'FAQs' },
                { href: '/privacy', label: 'Privacy Policy' },
                { href: '/terms', label: 'Terms of Service' },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-primary-400 transition">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-10 pt-6 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} GoodGrab. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
