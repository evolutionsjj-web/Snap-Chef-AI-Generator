
import React, { useState } from 'react';
import { Sparkles, CheckCircle2, X, Crown, Zap, Loader2, Tag, CheckCircle } from 'lucide-react';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PaywallModal: React.FC<PaywallModalProps> = ({ isOpen, onClose }) => {
  const [loadingPlan, setLoadingPlan] = useState<'monthly' | 'lifetime' | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{code: string, message: string} | null>(null);

  if (!isOpen) return null;

  const handlePromoChange = (val: string) => {
    const code = val.toUpperCase();
    setPromoCode(code);
    
    if (code === 'DIET3') {
      setAppliedPromo({ code, message: '3 Days Free Access Applied!' });
    } else if (code === 'DIET40') {
      setAppliedPromo({ code, message: '40% OFF first 3 months applied!' });
    } else {
      setAppliedPromo(null);
    }
  };

  const handleUpgrade = async (type: 'monthly' | 'lifetime') => {
    setLoadingPlan(type);
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          planType: type,
          origin: window.location.origin,
          // We pass the promo if it's relevant to the plan (DIET40 only works on monthly)
          appliedPromo: type === 'monthly' ? appliedPromo?.code : null
        }),
      });

      const data = await response.json();
      
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || 'Failed to create checkout session');
      }
    } catch (err: any) {
      alert(`Error: ${err.message}`);
      setLoadingPlan(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative bg-white w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
        >
          <X size={20} />
        </button>

        <div className="bg-gradient-to-br from-orange-500 to-rose-500 p-10 text-center text-white">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-3xl mb-4 backdrop-blur-md">
            <Crown size={32} />
          </div>
          <h2 className="text-3xl font-black mb-2">Unlock Custom Meals 🔒</h2>
          <p className="text-orange-50 font-medium">Upgrade to Pro to unlock diet-specific recipes and unlimited scans.</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-4">
            {[
              "Diet-Specific Recipes (Keto, Vegan, etc.)",
              "Unlimited Camera Scans & AI Processing",
              "Save & Archive Your Favorite Recipes",
              "Priority Support & Ad-Free Experience"
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 text-slate-700 font-bold text-sm">
                <CheckCircle2 className="text-orange-500" size={18} />
                {feature}
              </div>
            ))}
          </div>

          {/* Promo Code Input */}
          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-200">
            <div className="flex items-center gap-2 mb-3">
              <Tag size={14} className="text-slate-400" />
              <span className="text-[10px] font-black uppercase text-slate-400">Promo Code</span>
            </div>
            <input 
              type="text" 
              placeholder="Enter code (e.g. DIET40)"
              value={promoCode}
              onChange={(e) => handlePromoChange(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all uppercase"
            />
            {appliedPromo && (
              <div className="mt-3 flex items-center gap-2 text-emerald-600 animate-in slide-in-from-top-1 duration-300">
                <div className="w-5 h-5 bg-emerald-500 text-white rounded-full flex items-center justify-center">
                  <CheckCircle size={12} />
                </div>
                <span className="text-xs font-black uppercase tracking-tight">{appliedPromo.message}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              onClick={() => handleUpgrade('monthly')}
              disabled={loadingPlan !== null}
              className="group p-6 rounded-3xl border-2 border-slate-100 hover:border-orange-500 transition-all text-left disabled:opacity-50"
            >
              <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Monthly Plan</p>
              <div className="flex items-baseline gap-1">
                <p className={`text-2xl font-black ${appliedPromo?.code === 'DIET40' ? 'text-slate-400 line-through text-lg' : 'text-slate-900'}`}>$4.99</p>
                {appliedPromo?.code === 'DIET40' && <p className="text-2xl font-black text-emerald-600">$2.99</p>}
                <span className="text-sm font-medium text-slate-400">/mo</span>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs font-black text-orange-500">
                {loadingPlan === 'monthly' ? <Loader2 className="animate-spin" size={14} /> : <>Select Plan <Zap size={14} /></>}
              </div>
            </button>

            <button 
              onClick={() => handleUpgrade('lifetime')}
              disabled={loadingPlan !== null}
              className="group p-6 rounded-3xl border-2 border-orange-500 bg-orange-50/30 text-left relative overflow-hidden disabled:opacity-50"
            >
              <div className="absolute top-0 right-0 bg-orange-500 text-white text-[9px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-tighter">Value</div>
              <p className="text-[10px] font-black uppercase text-orange-500 mb-1">Lifetime Access</p>
              <p className="text-2xl font-black text-slate-900">$184.99</p>
              <div className="mt-4 flex items-center gap-2 text-xs font-black text-orange-500">
                {loadingPlan === 'lifetime' ? <Loader2 className="animate-spin" size={14} /> : <>Unlock Forever <Sparkles size={14} /></>}
              </div>
            </button>
          </div>

          <p className="text-center text-[11px] text-slate-400 font-bold uppercase tracking-tight">
            Apply code DIET40 at checkout for discount.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaywallModal;
