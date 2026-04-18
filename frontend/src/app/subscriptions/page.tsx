'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { subscriptionsApi, paymentsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { SubscriptionPlan } from '@/types';
import { formatPrice } from '@/lib/utils';
import toast from 'react-hot-toast';
import { FiCheck } from 'react-icons/fi';

declare global {
  interface Window { Razorpay: any; }
}

export default function SubscriptionsPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState<string | null>(null);

  useEffect(() => {
    subscriptionsApi.getPlans()
      .then(({ data }) => setPlans(data))
      .finally(() => setLoading(false));

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    setSubscribing(plan.id);
    try {
      // 1. Create subscription record
      const { data: sub } = await subscriptionsApi.subscribe(plan.id);

      // 2. Create payment
      const { data: paymentData } = await paymentsApi.createSubscriptionPayment(sub.id);

      // 3. Razorpay checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: 'GoodGrab',
        description: `${plan.name} Plan`,
        order_id: paymentData.razorpayOrderId,
        handler: async (response: any) => {
          try {
            await paymentsApi.verifySubscriptionPayment(sub.id, {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success(`Subscribed to ${plan.name} plan!`);
            router.push('/account');
          } catch {
            toast.error('Payment verification failed');
          }
        },
        prefill: { name: `${user?.firstName} ${user?.lastName}`, email: user?.email },
        theme: { color: '#16a34a' },
        modal: { ondismiss: () => { toast('Payment cancelled', { icon: 'ℹ️' }); setSubscribing(null); } },
      };

      new window.Razorpay(options).open();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to subscribe');
      setSubscribing(null);
    }
  };

  const fallbackPlans: SubscriptionPlan[] = [
    { id: '1', name: 'Weekly', slug: 'weekly', price: 999, duration: 'weekly', durationDays: 7, isPopular: false,
      description: 'Fresh meals for 7 days',
      features: ['7 meals per week', 'Free delivery', 'Salads & wraps', 'Cancel anytime'] },
    { id: '2', name: 'Monthly', slug: 'monthly', price: 3499, duration: 'monthly', durationDays: 30, isPopular: true,
      description: 'Best value for regulars',
      features: ['30 meals per month', 'Free delivery', 'All categories', 'Priority support', 'Cancel anytime'] },
    { id: '3', name: 'Corporate', slug: 'corporate', price: 9999, duration: 'monthly', durationDays: 30, isPopular: false,
      description: 'For teams & offices',
      features: ['100 meals per month', 'Free delivery', 'Custom menu', 'Dedicated manager', 'Invoice billing'] },
  ];

  const displayPlans = plans.length > 0 ? plans : fallbackPlans;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Subscription Plans</h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          Get fresh, healthy food delivered daily. Choose the plan that fits your lifestyle.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-8 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/2 mb-4" />
              <div className="h-10 bg-gray-200 rounded w-1/3 mb-6" />
              <div className="space-y-2">
                {[1, 2, 3, 4].map((j) => <div key={j} className="h-3 bg-gray-200 rounded" />)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayPlans.map((plan) => (
            <div
              key={plan.id}
              className={`card p-8 flex flex-col relative ${
                plan.isPopular ? 'border-2 border-primary-500 shadow-lg' : ''
              }`}
            >
              {plan.isPopular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                  Most Popular
                </span>
              )}
              <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
              {plan.description && (
                <p className="text-gray-500 text-sm mt-1">{plan.description}</p>
              )}
              <div className="mt-4 mb-6">
                <span className="text-4xl font-bold text-gray-900">{formatPrice(plan.price)}</span>
                <span className="text-gray-500 text-sm ml-1">/{plan.duration}</span>
              </div>

              {plan.features && (
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                      <FiCheck className="text-primary-600 shrink-0" size={16} />
                      {f}
                    </li>
                  ))}
                </ul>
              )}

              <button
                onClick={() => handleSubscribe(plan)}
                disabled={subscribing === plan.id}
                className={`w-full py-3 rounded-lg font-semibold transition text-sm ${
                  plan.isPopular
                    ? 'bg-primary-600 hover:bg-primary-700 text-white'
                    : 'border-2 border-primary-600 text-primary-600 hover:bg-primary-50'
                } disabled:opacity-50`}
              >
                {subscribing === plan.id ? 'Processing...' : `Get ${plan.name}`}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* FAQ */}
      <div className="mt-20 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            { q: 'Can I cancel anytime?', a: 'Yes, you can cancel your subscription at any time from your account page.' },
            { q: 'How is delivery handled?', a: 'We deliver fresh meals daily between 7am–10am to your registered address.' },
            { q: 'What if I am not satisfied?', a: 'We offer a Love-It Guarantee — if you\'re not happy, we\'ll make it right.' },
          ].map((item) => (
            <div key={item.q} className="card p-5">
              <p className="font-semibold text-gray-900 mb-2">{item.q}</p>
              <p className="text-gray-500 text-sm">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
