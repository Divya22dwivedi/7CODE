import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import axios from 'axios';
import {
  Zap, Cpu, ShieldCheck, Code, MessageCircle, Cloud,
  Infinity, Percent, Plus, Terminal, X, ShoppingCart
} from 'lucide-react';

import Header2 from './Header';
import Footer2 from './Footer';

const Premium = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, token } = useSelector((state) => state.auth);

  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState({ name: '', price: 0 });

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubscribeClick = (name, price) => {
    if (!isAuthenticated) {
    navigate('/accounts/login?redirectTo=/premium');
    } else {
      setSelectedPlan({ name, price });
      setShowCheckout(true);
    }
  };

  const handlePayment = async () => {
    const isLoaded = await loadRazorpay();
    if (!isLoaded) return alert("Razorpay failed to load.");

    const { data: order } = await axios.post(
      "http://localhost:5000/api/payment/order",
      { amount: selectedPlan.price * 100 },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const options = {
      key: "rzp_test_YOUR_KEY_ID",
      amount: order.amount,
      currency: order.currency,
      name: "7CodeArena",
      description: `${selectedPlan.name} Pro`,
      order_id: order.id,
      handler: async (response) => {
        await axios.post(
          "http://localhost:5000/api/payment/verify",
          { ...response, planType: selectedPlan.name },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setShowCheckout(false);
        alert("Payment successful 🚀");
        window.location.reload();
      },
      prefill: {
        name: user?.username,
        email: user?.email,
      },
      theme: { color: "#111827" },
    };

    new window.Razorpay(options).open();
  };

  return (
    <div className="relative min-h-screen bg-white text-gray-900">
      <Header2 />

      {/* HERO */}
      <section className="py-20 text-center max-w-4xl mx-auto px-4">
        <h1 className="text-5xl font-bold mb-6 tracking-tight">
          Upgrade to <span className="text-black">7CodeArena Pro</span>
        </h1>
        <p className="text-gray-500 text-lg leading-relaxed">
          Master coding with AI-powered tools, real-world challenges,
          and a gamified system designed to make you unstoppable.
        </p>
      </section>

      {/* PRICING */}
      <section className="max-w-5xl mx-auto px-4 grid md:grid-cols-2 gap-10 mb-24">

        {/* Monthly */}
        <div className="rounded-2xl border bg-white p-8 shadow-sm hover:shadow-lg transition">
          <h2 className="text-xl font-semibold mb-2">Monthly</h2>
          <p className="text-gray-500 text-sm mb-6">
            Flexible plan for short-term focus.
          </p>

          <div className="text-5xl font-bold mb-6">
            ₹299 <span className="text-lg text-gray-400">/mo</span>
          </div>

          <button
            onClick={() => handleSubscribeClick('Monthly', 299)}
            className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition"
          >
            Get Started
          </button>
        </div>

        {/* Yearly */}
        <div className="rounded-2xl border bg-gradient-to-b from-orange-50 to-white p-8 shadow-md hover:shadow-xl transition relative">
          <div className="absolute top-4 right-4 text-xs bg-white px-3 py-1 rounded-full shadow">
            🔥 Most Popular
          </div>

          <h2 className="text-xl font-semibold mb-2">Yearly</h2>
          <p className="text-gray-600 text-sm mb-6">
            Save more and stay consistent.
          </p>

          <div className="text-5xl font-bold mb-2">
            ₹1999 <span className="text-lg text-gray-400">/yr</span>
          </div>

          <p className="text-orange-600 text-sm font-semibold mb-6">
            Save 45% compared to monthly
          </p>

          <button
            onClick={() => handleSubscribeClick('Yearly', 1999)}
            className="w-full bg-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition"
          >
            Go Pro
          </button>
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-x-16 gap-y-12 mb-32">
        <FeatureItem icon={<Cpu />} title="Arena AI" desc="AI assistant for solving, debugging, and learning faster." />
        <FeatureItem icon={<Zap />} title="Turbo Judge" desc="Faster code execution when it matters." />
        <FeatureItem icon={<ShieldCheck />} title="Elite Challenges" desc="Exclusive high-quality problems." />
        <FeatureItem icon={<Code />} title="Smart Autocomplete" desc="Write code faster with suggestions." />
        <FeatureItem icon={<Terminal />} title="Advanced Debugger" desc="Breakpoints and step execution." />
        <FeatureItem icon={<MessageCircle />} title="Battle Simulations" desc="Real interview-style challenges." />
        <FeatureItem icon={<Cloud />} title="Arena Sync" desc="Access your progress anywhere." />
        <FeatureItem icon={<Infinity />} title="Infinite Labs" desc="Unlimited coding playgrounds." />
        <FeatureItem icon={<Percent />} title="Exclusive Discounts" desc="Save on premium content." />
      </section>

      {/* FAQ (UNCHANGED) */}
      <div className="max-w-6xl mx-auto px-6 py-24 flex flex-col md:flex-row gap-12">
        <div className="md:w-1/3">
          <h2 className="text-4xl font-bold text-gray-800">Frequently asked questions</h2>
        </div>
        <div className="md:w-2/3 border-t border-gray-100">
          <FAQItem question="What do I get with a premium subscription?" />
          <FAQItem question="What are premium solutions? Can I see a sample?" />
          <FAQItem question="How do you group questions by company?" />
          <FAQItem question="What if I subscribe and want to cancel?" />
          <FAQItem question="Can I subscribe with my current rates?" />
        </div>
      </div>

      {/* CHECKOUT */}
      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">

            <div className="flex justify-between items-center p-5 border-b">
              <div className="font-semibold flex items-center gap-2">
                <ShoppingCart size={18} /> Checkout
              </div>
              <button onClick={() => setShowCheckout(false)}>
                <X />
              </button>
            </div>

            <div className="p-6 text-sm text-gray-600">
              <p>You're purchasing <b>{selectedPlan.name}</b> plan.</p>

              <button
                onClick={handlePayment}
                className="mt-6 w-full bg-black text-white py-3 rounded-lg font-semibold"
              >
                Pay ₹{selectedPlan.price}
              </button>

              <p className="text-xs text-center mt-3 text-gray-400">
                🔒 Secured by Razorpay
              </p>
            </div>
          </div>
        </div>
      )}

      <Footer2 />
            {/* COMING SOON OVERLAY */}
      <div className="fixed inset-0 z-[100] bg-white/50 backdrop-blur-md flex items-center justify-center">
        <div className="text-center px-8 py-6">
          <div className="inline-block px-4 py-1.5 mb-4 rounded-full bg-black text-white text-xs font-semibold tracking-widest uppercase">
            7CodeArena Pro
          </div>

          <h2 className="text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight">
            Coming Soon
          </h2>

          <p className="mt-4 text-gray-600 text-base md:text-lg max-w-md mx-auto">
            Premium features are currently under development.
            Stay tuned — something powerful is coming.
          </p>
        </div>
      </div>
    </div>
  );
};

const FeatureItem = ({ icon, title, desc }) => (
  <div className="flex gap-4">
    <div className="mt-1 text-gray-700">{icon}</div>
    <div>
      <h3 className="font-semibold text-gray-800">{title}</h3>
      <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
    </div>
  </div>
);

const FAQItem = ({ question }) => (
  <div className="flex justify-between items-center py-6 border-b border-gray-100 cursor-pointer group">
    <span className="text-gray-700 font-medium group-hover:text-black transition">
      {question}
    </span>
    <Plus className="text-gray-400 w-5 h-5" />
  </div>
);

export default Premium;