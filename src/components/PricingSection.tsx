import React, { useState } from 'react';
import { Check, Zap, Rocket, Shield, Crown } from 'lucide-react';
import PaymentModalV2 from './PaymentModalV2';

const PLANS = [
  {
    name: 'Neural Lite',
    price: 499,
    description: 'Essential life optimization matrix.',
    features: ['Basic AI Planner', 'Goal Dashboard', 'Financial Logs'],
    icon: Zap,
    color: '#00f2ff'
  },
  {
    name: 'LifeOS PRO',
    price: 999,
    description: 'Advanced recursive intelligence suite.',
    features: ['Advanced AI Suggestions', 'Neural Skill Matrix', 'Secure Knowledge Vault', 'Real-time Biometrics'],
    icon: Rocket,
    color: '#7000ff',
    popular: true
  },
  {
    name: 'Neural Overlord',
    price: 2499,
    description: 'Maximum biological/digital synchronization.',
    features: ['Full System Autonomy', 'Exclusive AI Modules', 'Priority Support', 'Early Access Access'],
    icon: Crown,
    color: '#ffaa00'
  }
];

const PricingSection: React.FC = () => {
  const [loading, setLoading] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<any | null>(null);

  const loadRazorpayScript = () => {
      return new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
  };

  const initializePayment = async (plan: any) => {
    setLoading(plan.name);
    setPaymentStatus(null);
    
    try {
      // 1. Load Razorpay script
      const resLoad = await loadRazorpayScript();
      if (!resLoad) {
        setPaymentStatus({ success: false, message: 'NEURAL LINK FAILED: VERIFY CONNECTION http://localhost:5000/api/health' });
        return;
      }

      // 2. Create order on backend
      const resOrder = await fetch('http://localhost:5000/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: plan.price, planName: plan.name })
      });
      
      const orderData = await resOrder.json();
      
      if (!orderData.success) {
        setPaymentStatus({ success: false, message: 'Initialization Fault: Neural matrix unstable.' });
        return;
      }

      // 3. Open Razorpay Checkout
      const options = {
        key: orderData.key_id, 
        amount: orderData.amount,
        currency: orderData.currency,
        name: "LifeOS Integration",
        description: `Activation for ${plan.name} Protocol`,
        order_id: orderData.orderId,
        handler: async function (response: any) {
          // Verification Payload
          const verificationData = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planName: plan.name
          };

          // 4. Verify on Backend
          const resVerify = await fetch('http://localhost:5000/api/payment/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(verificationData)
          });
          
          const verifyResult = await resVerify.json();
          
          if (verifyResult.success) {
            setPaymentStatus({ success: true, message: `Neural Link established for ${plan.name}. Refresh to sync.` });
          } else {
            setPaymentStatus({ success: false, message: 'NEURAL LINK FAILED: VERIFY CONNECTION http://localhost:5000/api/health' });
          }
        },
        prefill: {
          name: "LifeOS User",
          email: "user@lifeos.neural",
          contact: "9999999999"
        },
        theme: { color: "#7000ff" },
        modal: {
            onDismiss: function() {
                setLoading(null);
                console.log("[LifeOS] User aborted sync sequence.");
            }
        }
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();

    } catch (err) {
      console.error("[LifeOS] Payment Path Fault:", err);
      setPaymentStatus({ success: false, message: 'NEURAL LINK FAILED: VERIFY CONNECTION http://localhost:5000/api/health' });
    } finally {
      if (!loading) setLoading(null);
    }
  };

  return (
    <section className="pricing-matrix" id="pricing">
      <div className="pricing-header">
        <h2 className="glow-text">Upgrade Your <span>Soul</span></h2>
        <p>Select your optimization protocol. Precision performance for the next phase of your evolution.</p>
      </div>

      {paymentStatus && (
        <div className={`payment-alert-overlay ${paymentStatus.success ? 'success' : 'error'}`}>
           <div className="payment-alert-card">
              <Shield size={48} />
              <h3>{paymentStatus.success ? 'Neural Sync Complete' : 'Sync Rejected'}</h3>
              <p>{paymentStatus.message}</p>
              <button onClick={() => setPaymentStatus(null)}>Return to Dashboard</button>
           </div>
        </div>
      )}

      {selectedPlan && (
        <PaymentModalV2 
          plan={selectedPlan} 
          onClose={() => setSelectedPlan(null)} 
          onSuccess={(method) => {
             console.log(`[LifeOS] Neural Link Paid via ${method}. Syncing...`);
             setSelectedPlan(null);
             setPaymentStatus({ success: true, message: `Neural Link established for ${selectedPlan.name} via ${method}. Refresh to sync.` });
          }}
        />
      )}

      <div className="pricing-grid">
        {PLANS.map((plan, i) => (
          <div key={i} className={`plan-card ${plan.popular ? 'popular' : ''}`}>
            {plan.popular && <div className="popular-badge">RECOMMENDED FLOW</div>}
            <div className="plan-icon" style={{ color: plan.color }}>
              <plan.icon size={32} />
            </div>
            <h3 className="plan-name">{plan.name}</h3>
            <div className="plan-price">
              <span className="currency">₹</span>
              <span className="amount">{plan.price}</span>
              <span className="period">/ONE-TIME</span>
            </div>
            <p className="plan-desc">{plan.description}</p>
            <ul className="plan-features">
              {plan.features.map((f, j) => (
                <li key={j}><Check size={14} /> {f}</li>
              ))}
            </ul>
            <button 
              className="plan-btn" 
              onClick={() => setSelectedPlan(plan)}
              disabled={loading === plan.name}
            >
              {loading === plan.name ? 'Syncing...' : 'INTEGRATE NOW'}
            </button>
          </div>
        ))}
      </div>

      <style>{`
        .pricing-matrix { padding: 8rem 2rem; position: relative; z-index: 10; max-width: 1200px; margin: 0 auto; }
        .pricing-header { text-align: center; margin-bottom: 5rem; }
        .pricing-header h2 { font-size: 3.5rem; margin-bottom: 1rem; }
        .pricing-header span { color: var(--primary-glow); }
        .pricing-header p { color: var(--text-secondary); max-width: 600px; margin: 0 auto; }

        .pricing-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
        
        .plan-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 32px;
          padding: 3rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          transition: 0.4s;
          position: relative;
          overflow: hidden;
        }

        .plan-card:hover { border-color: var(--primary-glow); transform: translateY(-10px); background: rgba(255, 255, 255, 0.04); }
        .plan-card.popular { border-color: #7000ff88; box-shadow: 0 20px 50px rgba(112, 0, 255, 0.1); }
        .popular-badge { position: absolute; top: 1.5rem; right: -2rem; background: #7000ff; color: white; padding: 0.4rem 3rem; font-size: 0.6rem; font-weight: 800; transform: rotate(45deg); letter-spacing: 1px; }

        .plan-price { display: flex; align-items: baseline; gap: 0.4rem; }
        .currency { font-size: 1.2rem; font-weight: 700; color: var(--text-secondary); }
        .amount { font-size: 3rem; font-weight: 900; font-family: var(--font-heading); }
        .period { font-size: 0.7rem; color: var(--text-secondary); letter-spacing: 1px; }

        .plan-desc { font-size: 0.9rem; color: var(--text-secondary); line-height: 1.5; min-height: 3rem; }
        
        .plan-features { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 1rem; }
        .plan-features li { display: flex; align-items: center; gap: 0.8rem; font-size: 0.85rem; font-weight: 600; color: rgba(255, 255, 255, 0.8); }
        .plan-features li svg { color: #00ff88; flex-shrink: 0; }

        .plan-btn {
          margin-top: 2rem;
          padding: 1.2rem;
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.05);
          color: white;
          font-weight: 800;
          font-size: 0.8rem;
          letter-spacing: 2px;
          cursor: pointer;
          transition: 0.3s;
        }

        .plan-card.popular .plan-btn { background: var(--premium-gradient); border: none; box-shadow: 0 4px 20px rgba(112, 0, 255, 0.3); }

        .plan-btn:hover:not(:disabled) { transform: translateY(-3px); filter: brightness(1.2); }
        .plan-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        /* Alert Overlay */
        .payment-alert-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(10px);
          display: flex; align-items: center; justify-content: center; z-index: 10000;
        }
        .payment-alert-card {
          background: #0d1117; border: 1px solid rgba(255,255,255,0.1); border-radius: 40px;
          padding: 4rem; text-align: center; max-width: 500px;
        }
        .payment-alert-overlay.success svg { color: #00ff88; filter: drop-shadow(0 0 10px #00ff88); }
        .payment-alert-overlay.error svg { color: #ff3366; filter: drop-shadow(0 0 10px #ff3366); }
        .payment-alert-card h3 { font-size: 2rem; margin: 1.5rem 0 1rem; }
        .payment-alert-card p { color: var(--text-secondary); margin-bottom: 2rem; }
        .payment-alert-card button { background: var(--premium-gradient); color: white; border: none; padding: 1rem 3rem; border-radius: 50px; font-weight: 800; cursor: pointer; }

        @media (max-width: 1024px) {
          .pricing-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
};

export default PricingSection;
