import { useState } from "react";
import { X, Zap, Check, Loader2, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import useTripStore from "../store/tripStore";
import useAuthStore from "../store/authStore.js";
import { createOrder, verifyPayment } from "../api/trips.js";

const PLANS = [
  { key: "pro",  name: "Pro",  price: 199, per: "/ trip",  features: ["Unlimited AI trips", "Offline access", "Hidden gems", "WhatsApp share", "Weather alerts"] },
  { key: "team", name: "Team", price: 499, per: "/ month", features: ["Everything in Pro", "Up to 5 travellers", "Group budget split", "Priority support"] },
];

export default function PaywallModal() {
  const { showPaywall, closePaywall, unlockPremium, FREE_LIMIT } = useTripStore();
  const { updateUser } = useAuthStore();
  const [loading,  setLoading]  = useState(false);
  const [selected, setSelected] = useState("pro");

  const handlePayment = async () => {
    setLoading(true);
    try {
      const order = await createOrder(selected);
      const options = {
        key: order.razorpay_key_id, amount: order.amount, currency: "INR",
        name: "TripKar", description: `${selected.toUpperCase()} Plan`,
        order_id: order.order_id,
        handler: async (resp) => {
          try {
            const result = await verifyPayment({ razorpay_order_id: resp.razorpay_order_id, razorpay_payment_id: resp.razorpay_payment_id, razorpay_signature: resp.razorpay_signature });
            updateUser(result.user);
            unlockPremium();
            toast.success(`🎉 Welcome to TripKar ${selected.toUpperCase()}!`);
          } catch { toast.error("Payment verification failed."); }
        },
        theme: { color: "#3dffa0" },
        modal: { ondismiss: () => setLoading(false) },
      };
      new window.Razorpay(options).open();
    } catch { toast.error("Payment gateway error. Please try again."); setLoading(false); }
  };

  return (
    <AnimatePresence>
      {showPaywall && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={closePaywall} />
          <motion.div className="relative z-10 w-full max-w-md"
            initial={{ opacity: 0, scale: 0.92, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}>
            <div className="card relative overflow-hidden">
              {/* Glow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-brand-accent/8 blur-3xl rounded-full pointer-events-none" />

              <button onClick={closePaywall} className="absolute top-4 right-4 text-brand-muted hover:text-white transition-colors z-10">
                <X size={18} />
              </button>

              {/* Header */}
              <div className="text-center mb-6 relative">
                <div className="w-14 h-14 rounded-2xl bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center mx-auto mb-4">
                  <Lock size={24} className="text-brand-accent" />
                </div>
                <h2 className="font-display font-bold text-xl mb-2">You've used all {FREE_LIMIT} free trips!</h2>
                <p className="text-brand-muted text-sm leading-relaxed">
                  Upgrade to keep generating unlimited AI trip plans.
                </p>
              </div>

              {/* Plan toggle */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                {PLANS.map((plan) => (
                  <button key={plan.key} onClick={() => setSelected(plan.key)}
                    className={`rounded-xl p-4 border text-left transition-all duration-200 ${
                      selected === plan.key ? "border-brand-accent bg-brand-accent/8" : "border-brand-border hover:border-brand-muted"
                    }`}>
                    <div className="font-display font-bold text-sm mb-1">{plan.name}</div>
                    <div className="text-brand-accent font-bold text-xl">₹{plan.price}</div>
                    <div className="text-brand-muted text-xs">{plan.per}</div>
                  </button>
                ))}
              </div>

              {/* Features */}
              <ul className="flex flex-col gap-2.5 mb-6">
                {PLANS.find((p) => p.key === selected)?.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-brand-muted">
                    <Check size={14} className="text-brand-accent flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>

              <button onClick={handlePayment} disabled={loading} className="btn-primary w-full justify-center text-base py-3.5">
                {loading ? <><Loader2 size={16} className="animate-spin" /> Processing...</> : <>Upgrade to {selected.toUpperCase()} — ₹{PLANS.find(p => p.key === selected)?.price}</>}
              </button>
              <p className="text-center text-xs text-brand-muted mt-3">Secure payment via Razorpay</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}