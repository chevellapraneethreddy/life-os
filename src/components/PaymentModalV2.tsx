import React, { useState } from "react";
import { X, ShieldCheck, ChevronRight, CreditCard, Landmark, Wallet } from "lucide-react";

interface PaymentModalV2Props {
  onClose: () => void;
  plan: {
      name: string;
      price: number;
      color: string;
  };
  onSuccess: (method: string) => void;
}

export default function PaymentModalV2({ onClose, plan, onSuccess }: PaymentModalV2Props) {
  const [method, setMethod] = useState("upi");
  const [loading, setLoading] = useState(false);

  const handlePayment = () => {
    setLoading(true);
    setTimeout(() => {
      onSuccess(method);
      setLoading(false);
    }, 1800);
  };

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal-card">
        {/* Header */}
        <div className="payment-modal-header">
          <div className="header-branding">
            <h2 className="brand-name">DemoPay</h2>
            <p className="brand-tagline">Secure Payment Gateway // Razorpay Simulation</p>
          </div>
          <button className="close-btn-v2" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Amount */}
        <div className="payment-amount-section">
          <div className="amount-info">
             <p className="amount-label">Protocol: {plan.name}</p>
             <h1 className="amount-value">₹{plan.price}</h1>
          </div>
          <div className="secure-badge">
             <ShieldCheck size={16} /> Secure
          </div>
        </div>

        {/* Payment Methods */}
        <div className="payment-body">
          <p className="section-title">Choose payment method</p>

          <div className="methods-list">
              {/* UPI */}
              <div
                onClick={() => setMethod("upi")}
                className={`method-item ${method === "upi" ? "selected" : ""}`}
              >
                <div className="method-left">
                   <Wallet size={18} />
                   <span>UPI</span>
                </div>
                <ChevronRight size={16} className="chevron" />
              </div>

              {/* Card */}
              <div
                onClick={() => setMethod("card")}
                className={`method-item ${method === "card" ? "selected" : ""}`}
              >
                <div className="method-left">
                   <CreditCard size={18} />
                   <span>Cards</span>
                </div>
                <ChevronRight size={16} className="chevron" />
              </div>

              {/* Netbanking */}
              <div
                onClick={() => setMethod("netbanking")}
                className={`method-item ${method === "netbanking" ? "selected" : ""}`}
              >
                <div className="method-left">
                   <Landmark size={18} />
                   <span>Netbanking</span>
                </div>
                <ChevronRight size={16} className="chevron" />
              </div>
          </div>

          {/* Dynamic Inputs */}
          <div className="dynamic-inputs">
              {method === "upi" && (
                <div className="input-group">
                  <input
                    placeholder="Enter UPI ID (example@upi)"
                    className="modal-input"
                  />
                  <p className="input-hint">Your UPI ID is usually mobile-number@upi or name@bank</p>
                </div>
              )}

              {method === "card" && (
                <div className="card-inputs">
                  <input placeholder="Card Number" className="modal-input" />
                  <div className="input-row">
                    <input placeholder="MM/YY" className="modal-input half" />
                    <input placeholder="CVV" className="modal-input half" />
                  </div>
                </div>
              )}

              {method === "netbanking" && (
                <select className="modal-input select">
                  <option>Select Bank</option>
                  <option>SBI</option>
                  <option>HDFC</option>
                  <option>ICICI</option>
                  <option>AXIS</option>
                </select>
              )}
          </div>

          {/* Pay Button */}
          <button
            onClick={handlePayment}
            disabled={loading}
            className="payment-submit-btn"
            style={{ '--btn-accent': plan.color } as any}
          >
            {loading ? "PROCESSING..." : `PAY ₹${plan.price}`}
          </button>

          <p className="modal-footer-text">
            100% secure • Powered by DemoPay Engine
          </p>
        </div>
      </div>

      <style>{`
        .payment-modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(15px);
          display: flex; align-items: center; justify-content: center; z-index: 100000;
          animation: modalOverlayIn 0.3s ease;
        }

        @keyframes modalOverlayIn { from { opacity: 0; } to { opacity: 1; } }

        .payment-modal-card {
          width: 100%; max-width: 440px; background: #fff; border-radius: 24px;
          overflow: hidden; color: #1a1a1a; box-shadow: 0 30px 60px rgba(0,0,0,0.5);
          animation: modalIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes modalIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }

        .payment-modal-header {
          background: #000; color: #fff; padding: 1.5rem 2rem; display: flex;
          justify-content: space-between; align-items: center;
        }

        .brand-name { font-size: 1.25rem; font-weight: 800; margin: 0; letter-spacing: -0.5px; }
        .brand-tagline { font-size: 0.65rem; opacity: 0.6; margin: 0; font-family: monospace; text-transform: uppercase; letter-spacing: 0.5px; }
        
        .close-btn-v2 { background: transparent; border: none; color: #fff; cursor: pointer; opacity: 0.6; transition: 0.2s; }
        .close-btn-v2:hover { opacity: 1; transform: rotate(90deg); }

        .payment-amount-section {
          padding: 1.5rem 2rem; border-bottom: 1px solid #f0f0f0; display: flex;
          justify-content: space-between; align-items: center;
        }

        .amount-label { font-size: 0.75rem; color: #888; margin: 0 0 0.25rem; font-weight: 600; }
        .amount-value { font-size: 2.25rem; font-weight: 900; margin: 0; color: #000; letter-spacing: -1px; }
        .secure-badge { background: #e6fffa; color: #2c7a7b; padding: 0.4rem 0.8rem; border-radius: 50px; font-size: 0.7rem; font-weight: 800; display: flex; align-items: center; gap: 0.4rem; }

        .payment-body { padding: 2rem; }
        .section-title { font-size: 0.85rem; font-weight: 700; color: #555; margin-bottom: 1.2rem; }

        .methods-list { display: flex; flex-direction: column; gap: 0.8rem; margin-bottom: 1.5rem; }
        .method-item {
          border: 1px solid #eee; border-radius: 12px; padding: 1rem 1.2rem; cursor: pointer;
          display: flex; justify-content: space-between; align-items: center; transition: 0.2s;
        }
        .method-item:hover { background: #f9f9f9; border-color: #ddd; }
        .method-item.selected { border-color: #000; background: #f4f4f4; }
        
        .method-left { display: flex; align-items: center; gap: 1rem; font-weight: 600; font-size: 0.95rem; }
        .chevron { opacity: 0.4; transition: 0.2s; }
        .method-item.selected .chevron { transform: translateX(4px); opacity: 1; color: #000; }

        .dynamic-inputs { margin-bottom: 2rem; min-height: 80px; }
        .modal-input {
          width: 100%; padding: 0.8rem 1rem; border: 1px solid #ddd; border-radius: 10px;
          font-size: 0.9rem; transition: 0.2s; box-sizing: border-box; outline: none;
        }
        .modal-input:focus { border-color: #000; box-shadow: 0 0 0 4px rgba(0,0,0,0.05); }
        .input-hint { font-size: 0.65rem; color: #999; margin-top: 0.5rem; }
        
        .card-inputs { display: flex; flex-direction: column; gap: 0.6rem; }
        .input-row { display: flex; gap: 0.6rem; }
        .half { width: calc(50% - 0.3rem); }

        .payment-submit-btn {
          width: 100%; padding: 1.2rem; background: #000; color: #fff; border: none;
          border-radius: 12px; font-weight: 800; font-size: 1rem; letter-spacing: 1px;
          cursor: pointer; transition: 0.3s;
        }
        .payment-submit-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(0,0,0,0.1); filter: brightness(1.2); }
        .payment-submit-btn:disabled { opacity: 0.5; cursor: wait; }

        .modal-footer-text { font-size: 0.65rem; color: #bbb; text-align: center; margin-top: 1.5rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
      `}</style>
    </div>
  );
}
