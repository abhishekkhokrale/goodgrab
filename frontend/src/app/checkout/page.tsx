'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { ordersApi, paymentsApi } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { RazorpayResponse } from '@/types';
import toast from 'react-hot-toast';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, fetchCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    deliveryName: '',
    deliveryPhone: '',
    deliveryAddress: '',
    deliveryCity: '',
    deliveryPincode: '',
    notes: '',
  });

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    fetchCart();
    if (user) {
      setForm((f) => ({
        ...f,
        deliveryName: `${user.firstName} ${user.lastName}`,
        deliveryPhone: user.phone || '',
        deliveryAddress: user.address || '',
        deliveryCity: user.city || '',
        deliveryPincode: user.pincode || '',
      }));
    }
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, [isAuthenticated, user]);

  const deliveryCharge = subtotal >= 500 ? 0 : 40;
  const total = subtotal + deliveryCharge;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) { toast.error('Your cart is empty'); return; }
    setLoading(true);

    try {
      // 1. Create backend order
      const { data: order } = await ordersApi.create(form);

      // 2. Create Razorpay order
      const { data: paymentData } = await paymentsApi.createOrderPayment(order.id);

      // 3. Open Razorpay checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: 'GoodGrab',
        description: `Order #${paymentData.orderNumber}`,
        order_id: paymentData.razorpayOrderId,
        handler: async (response: RazorpayResponse) => {
          try {
            // 4. Verify payment
            await paymentsApi.verifyOrderPayment(order.id, {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Order placed successfully!');
            router.push(`/account/orders`);
          } catch {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        prefill: {
          name: form.deliveryName,
          contact: form.deliveryPhone,
          email: user?.email,
        },
        theme: { color: '#16a34a' },
        modal: {
          ondismiss: () => {
            toast('Payment cancelled', { icon: 'ℹ️' });
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to place order');
      setLoading(false);
    }
  };

  if (items.length === 0 && !loading) {
    router.push('/cart');
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Delivery Form */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-lg font-bold mb-5">Delivery Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
              <input name="deliveryName" value={form.deliveryName} onChange={handleChange}
                required className="input-field" placeholder="John Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
              <input name="deliveryPhone" value={form.deliveryPhone} onChange={handleChange}
                required className="input-field" placeholder="+91 98765 43210" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
              <input name="deliveryAddress" value={form.deliveryAddress} onChange={handleChange}
                required className="input-field" placeholder="Flat no, Building, Street" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
              <input name="deliveryCity" value={form.deliveryCity} onChange={handleChange}
                required className="input-field" placeholder="Mumbai" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pincode *</label>
              <input name="deliveryPincode" value={form.deliveryPincode} onChange={handleChange}
                required className="input-field" placeholder="400001" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange}
                className="input-field resize-none" rows={2} placeholder="Leave at door, ring bell, etc." />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-lg font-bold mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm max-h-48 overflow-y-auto mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span className="text-gray-600 truncate flex-1">{item.product.name} × {item.quantity}</span>
                  <span className="font-medium ml-2">{formatPrice(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery</span>
                <span className={deliveryCharge === 0 ? 'text-primary-600' : ''}>
                  {deliveryCharge === 0 ? 'FREE' : formatPrice(deliveryCharge)}
                </span>
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-base">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-5 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5" />
              ) : (
                `Pay ${formatPrice(total)} via Razorpay`
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
