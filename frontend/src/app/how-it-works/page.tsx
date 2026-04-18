export default function HowItWorksPage() {
  const steps = [
    { num: '01', title: 'Browse Menu', desc: 'Explore our fresh menu — salads, smoothies, wraps, sandwiches, juices, and yogurts made daily.', icon: '🥗' },
    { num: '02', title: 'Add to Cart', desc: 'Select your favorite items, choose quantities, and add them to your cart in seconds.', icon: '🛒' },
    { num: '03', title: 'Checkout & Pay', desc: 'Enter your delivery address and pay securely via Razorpay. COD also available.', icon: '💳' },
    { num: '04', title: 'Fresh Delivery', desc: 'Your order is prepared fresh and delivered to your door within 2–4 hours.', icon: '🚚' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          Getting healthy food delivered has never been easier. Here&apos;s how it works in 4 simple steps.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {steps.map((step, i) => (
          <div key={step.num} className="relative text-center">
            {i < steps.length - 1 && (
              <div className="hidden lg:block absolute top-10 left-1/2 w-full border-t-2 border-dashed border-primary-200 z-0" />
            )}
            <div className="relative z-10">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">
                {step.icon}
              </div>
              <span className="text-xs font-bold text-primary-400 tracking-widest">{step.num}</span>
              <h3 className="text-lg font-bold text-gray-900 mt-1 mb-2">{step.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-20 bg-primary-50 rounded-2xl p-10 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to eat healthy?</h2>
        <p className="text-gray-500 mb-6">Join thousands of happy customers who trust GoodGrab for their daily nutrition.</p>
        <a href="/products" className="btn-primary text-base px-8 py-3 inline-block">
          Order Now
        </a>
      </div>
    </div>
  );
}
