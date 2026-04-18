'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { productsApi } from '@/lib/api';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { Product } from '@/types';
import { formatPrice, getDiscountPercent } from '@/lib/utils';
import { FiMinus, FiPlus, FiShoppingCart, FiArrowLeft } from 'react-icons/fi';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const { addItem, isLoading } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    productsApi.getBySlug(slug)
      .then(({ data }) => setProduct(data))
      .catch(() => router.push('/products'))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (!product) return;
    await addItem(product.id, qty);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="aspect-square bg-gray-200 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/4" />
            <div className="h-8 bg-gray-200 rounded" />
            <div className="h-6 bg-gray-200 rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return null;

  const discount = product.originalPrice && product.originalPrice > product.price
    ? getDiscountPercent(product.price, product.originalPrice) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/products" className="flex items-center gap-2 text-gray-500 hover:text-primary-600 mb-8 text-sm">
        <FiArrowLeft size={16} /> Back to Menu
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Image */}
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50">
          {product.imageUrl ? (
            <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-8xl">🥗</div>
          )}
          {discount && (
            <span className="badge-discount text-sm px-3 py-1.5">-{discount}%</span>
          )}
        </div>

        {/* Info */}
        <div>
          <span className="text-sm font-medium text-primary-600 uppercase tracking-wider">
            {product.category?.name}
          </span>
          <h1 className="text-3xl font-bold text-gray-900 mt-2 mb-4">{product.name}</h1>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-lg text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
            )}
          </div>

          {product.description && (
            <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>
          )}

          {/* Nutrition */}
          {(product.calories || product.protein || product.carbs || product.fat) && (
            <div className="grid grid-cols-4 gap-3 mb-6 bg-primary-50 rounded-xl p-4">
              {[
                { label: 'Calories', value: product.calories, unit: 'kcal' },
                { label: 'Protein', value: product.protein, unit: 'g' },
                { label: 'Carbs', value: product.carbs, unit: 'g' },
                { label: 'Fat', value: product.fat, unit: 'g' },
              ].map(
                (n) =>
                  n.value != null && (
                    <div key={n.label} className="text-center">
                      <div className="text-lg font-bold text-primary-700">{n.value}{n.unit}</div>
                      <div className="text-xs text-gray-500">{n.label}</div>
                    </div>
                  ),
              )}
            </div>
          )}

          {/* Ingredients */}
          {product.ingredients && product.ingredients.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Ingredients</h3>
              <p className="text-gray-600 text-sm">{product.ingredients.join(', ')}</p>
            </div>
          )}

          {/* Add to Cart */}
          {product.stock > 0 ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-gray-200 rounded-lg">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="p-3 hover:bg-gray-50 transition"
                >
                  <FiMinus size={16} />
                </button>
                <span className="w-12 text-center font-semibold">{qty}</span>
                <button
                  onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="p-3 hover:bg-gray-50 transition"
                >
                  <FiPlus size={16} />
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={isLoading}
                className="btn-primary flex items-center gap-2 flex-1 justify-center"
              >
                <FiShoppingCart size={18} />
                Add to Cart — {formatPrice(product.price * qty)}
              </button>
            </div>
          ) : (
            <div className="bg-gray-100 text-gray-500 text-center py-3 rounded-lg font-medium">
              Out of Stock
            </div>
          )}

          {product.weight && (
            <p className="text-sm text-gray-400 mt-4">Weight: {product.weight}</p>
          )}
        </div>
      </div>
    </div>
  );
}
