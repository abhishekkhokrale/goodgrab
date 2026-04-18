'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ordersApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Order } from '@/types';
import { formatPrice } from '@/lib/utils';
import { FiPackage, FiUser, FiLogOut, FiChevronDown, FiChevronUp } from 'react-icons/fi';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated, logout } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    ordersApi.getMyOrders()
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Account</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <div className="card p-4 space-y-1">
            <Link href="/account"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 hover:bg-gray-50 font-medium text-sm">
              <FiUser size={16} /> Profile
            </Link>
            <Link href="/account/orders"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary-50 text-primary-700 font-medium text-sm">
              <FiPackage size={16} /> Orders
            </Link>
            <button onClick={() => { logout(); router.push('/'); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 hover:bg-red-50 font-medium text-sm">
              <FiLogOut size={16} /> Logout
            </button>
          </div>
        </div>

        {/* Orders */}
        <div className="md:col-span-3 space-y-4">
          <h2 className="text-lg font-bold">Order History</h2>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card p-5 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="card p-10 text-center text-gray-500">
              <div className="text-4xl mb-3">📦</div>
              <p className="font-medium">No orders yet</p>
              <Link href="/products" className="text-primary-600 text-sm mt-2 hover:underline block">
                Start shopping →
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="card overflow-hidden">
                <div
                  className="p-5 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                  onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                >
                  <div>
                    <p className="font-semibold text-gray-900">{order.orderNumber}</p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'long', year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_COLORS[order.status]}`}>
                      {order.status}
                    </span>
                    <span className="font-bold text-gray-900">{formatPrice(order.total)}</span>
                    {expanded === order.id ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                  </div>
                </div>

                {expanded === order.id && (
                  <div className="border-t border-gray-100 p-5">
                    <div className="space-y-2 mb-4">
                      {order.items?.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="text-gray-600">{item.productName} × {item.quantity}</span>
                          <span className="font-medium">{formatPrice(item.total)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-gray-100 pt-3 text-sm space-y-1">
                      <div className="flex justify-between text-gray-500">
                        <span>Delivery to</span>
                        <span>{order.deliveryCity}, {order.deliveryPincode}</span>
                      </div>
                      <div className="flex justify-between text-gray-500">
                        <span>Payment</span>
                        <span className={order.paymentStatus === 'paid' ? 'text-green-600 font-medium' : 'text-yellow-600'}>
                          {order.paymentStatus.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
