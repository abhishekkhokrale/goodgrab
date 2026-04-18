'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types';
import { formatPrice, getDiscountPercent } from '@/lib/utils';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { FiShoppingCart } from 'react-icons/fi';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem, isLoading } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? getDiscountPercent(product.price, product.originalPrice)
      : null;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    await addItem(product.id);
  };

  return (
    <Link href={`/products/${product.slug}`} className="group card hover:shadow-md transition-shadow duration-200">
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary-50">
            <span className="text-4xl">🥗</span>
          </div>
        )}
        {discount && (
          <span className="badge-discount">-{discount}%</span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="text-white font-semibold text-sm bg-black/60 px-3 py-1 rounded-full">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        <p className="text-xs text-primary-600 font-medium uppercase tracking-wide mb-1">
          {product.category?.name}
        </p>
        <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 leading-snug mb-2 group-hover:text-primary-700 transition">
          {product.name}
        </h3>

        {/* Nutritional info */}
        {(product.calories || product.protein) && (
          <div className="flex gap-3 text-xs text-gray-500 mb-3">
            {product.calories && <span>{product.calories} kcal</span>}
            {product.protein && <span>{product.protein}g protein</span>}
          </div>
        )}

        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="text-base font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-gray-400 line-through ml-2">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || isLoading}
            className="flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiShoppingCart size={14} />
            Add
          </button>
        </div>
      </div>
    </Link>
  );
}
