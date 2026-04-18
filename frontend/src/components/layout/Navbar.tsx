'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { FiMenu, FiX } from 'react-icons/fi';
import { BsPerson, BsCart2 } from 'react-icons/bs';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();
  const { itemCount, fetchCart } = useCartStore();

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '/', label: 'HOME' },
    { href: '/products', label: 'OUR MENU' },
    { href: '/how-it-works', label: 'HOW IT WORKS' },
    { href: '/vending-machine', label: 'FIND VENDING MACHINE' },
    { href: '/our-farm', label: 'OUR FARM' },
    { href: '/about', label: 'OUR STORY' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${
        scrolled ? 'shadow-md' : 'border-b border-gray-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-10 h-10 rounded-full border-2 border-primary-600 flex items-center justify-center">
              <span className="text-primary-600 text-lg">🌿</span>
            </div>
            <span className="text-xl font-bold text-gray-800 tracking-tight">
              Good<span className="text-primary-600">grab</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-700 hover:text-primary-600 font-medium transition-colors text-xs tracking-wide whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative group">
                <button className="flex items-center gap-1.5 text-gray-700 hover:text-primary-600 transition p-1">
                  <BsPerson size={22} />
                </button>
                <div className="absolute right-0 top-10 w-44 bg-white border border-gray-100 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  <div className="px-4 py-2.5 border-b border-gray-50 text-sm font-medium text-gray-900">
                    {user?.firstName} {user?.lastName}
                  </div>
                  <Link href="/account" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50">
                    My Account
                  </Link>
                  <Link href="/account/orders" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50">
                    My Orders
                  </Link>
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-b-xl"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/auth/login" className="text-gray-700 hover:text-primary-600 transition p-1">
                <BsPerson size={22} />
              </Link>
            )}

            <Link href="/cart" className="relative text-gray-700 hover:text-primary-600 transition p-1">
              <BsCart2 size={22} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center leading-none">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>

            <button
              className="lg:hidden p-1 text-gray-700"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden border-t border-gray-100 bg-white px-4 py-4 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="text-gray-700 font-medium py-2.5 border-b border-gray-50 text-sm"
            >
              {link.label}
            </Link>
          ))}
          {!isAuthenticated && (
            <Link href="/auth/login" onClick={() => setMenuOpen(false)}
              className="mt-2 btn-primary text-center text-sm">
              Login / Sign Up
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
