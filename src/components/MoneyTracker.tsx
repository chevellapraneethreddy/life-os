import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Database, 
  TrendingUp, 
  TrendingDown, 
  ArrowDownRight, 
  ArrowUpRight, 
  Plus, 
  Trash2, 
  Edit3, 
  X,
  PieChart,
  Calendar,
  Tag,
  FileText,
  Save
} from 'lucide-react';
import ModuleCard from './ModuleCard';
import { useLifeData } from '../hooks/useLifeData';

interface Transaction {
  _id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
}

const MoneyTracker: React.FC = () => {
  const { data, loading, transactions, addTransaction, deleteTransaction, updateTransaction } = useLifeData();
  const [showModal, setShowModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', msg: string } | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    type: 'expense' as 'income' | 'expense',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Esc key listener
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const finances = useMemo(() => {
    if (!data?.finances) return { balance: 0, income: 0, expenses: 0, trend: 0, savingsRate: 0, topCategories: [] as [string, number][] };
    
    // Calculate from transactions for real-time accuracy
    const inc = transactions?.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0) || 0;
    const exp = transactions?.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0) || 0;
    const bal = inc - exp;
    const rate = inc > 0 ? ((inc - exp) / inc) * 100 : 0;
    
    // Category Breakdown (Top 5 Expenses)
    const catMap: Record<string, number> = {};
    transactions?.filter(t => t.type === 'expense').forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount;
    });
    const topCategories = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { 
      balance: bal, 
      income: inc, 
      expenses: exp, 
      trend: data.finances.trend, 
      savingsRate: Math.max(0, Math.round(rate * 10) / 10),
      topCategories
    };
  }, [data, transactions]);

  const handleOpenModal = (transaction?: Transaction, initialType?: 'income' | 'expense') => {
    setFeedback(null);
    if (transaction) {
      setEditingTransaction(transaction);
      setFormData({
        type: transaction.type,
        amount: transaction.amount.toString(),
        category: transaction.category,
        description: transaction.description || '',
        date: new Date(transaction.date).toISOString().split('T')[0]
      });
    } else {
      setEditingTransaction(null);
      setFormData({
        type: initialType || 'expense',
        amount: '',
        category: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const amountValue = parseFloat(formData.amount);
    const dateValue = new Date(formData.date);

    // Deep Validation Matrix
    if (!formData.amount || isNaN(amountValue) || amountValue <= 0) {
      setFeedback({ type: 'error', msg: 'Quantum Deficit: Enter a valid positive amount.' });
      return;
    }
    if (!formData.category.trim()) {
      setFeedback({ type: 'error', msg: 'Metadata Null: Category field is required.' });
      return;
    }
    if (isNaN(dateValue.getTime())) {
      setFeedback({ type: 'error', msg: 'Temporal Displacement: Invalid date format detected.' });
      return;
    }
    
    setIsSubmitting(true);
    const payload = {
      ...formData,
      amount: amountValue
    };

    try {
      let result;
      if (editingTransaction) {
        result = await updateTransaction(editingTransaction._id, payload);
      } else {
        result = await addTransaction(payload);
      }

      if (result.success) {
        setFeedback({ type: 'success', msg: `Node ${formData.type === 'income' ? 'Inflow' : 'Outflow'} Optimized Successfully.` });
        setTimeout(() => setShowModal(false), 1000);
      } else {
        setFeedback({ type: 'error', msg: result.error || 'System rejection. Check uplink core.' });
      }
    } catch (err: any) {
      console.error(`[LifeOS] Neural Path Fault:`, err);
      setFeedback({ 
        type: 'error', 
        msg: 'NEURAL LINK FAILED: VERIFY CONNECTION http://localhost:5000/api/health.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const result = await deleteTransaction(id);
    if (!result.success) {
      alert(result.error);
    }
  };

  if (loading || !data || !data.finances) {
    return (
      <ModuleCard icon={Database} title="Money Tracker" id="money-tracker">
        <div className="flex items-center justify-center h-48" style={{ color: 'var(--text-secondary)' }}>
          <div className="flex flex-col items-center gap-4">
            <div className="loading-ring"></div>
            <div className="animate-pulse">Accessing Secure Vault...</div>
          </div>
        </div>
      </ModuleCard>
    );
  }

  const isPositive = finances.trend >= 0;

  return (
    <ModuleCard icon={Database} title="Money Tracker" drift="0.05" id="money-tracker">
      <div className="money-tracker-container">
        {/* Main Summary */}
        <div className="balance-container">
          <span className="label">Total Liquidity</span>
          <div className="balance">${finances.balance.toLocaleString()}</div>
          <div className={`trend-badge ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>System {isPositive ? 'Optimal' : 'Deficit'} ({isPositive ? '+' : ''}{finances.trend}%)</span>
          </div>
        </div>
        
        {/* Key Metrics */}
        <div className="metrics-grid">
          <div className="metric-box income">
            <div className="m-icon"><ArrowUpRight size={18} /></div>
            <div className="m-data">
              <span className="m-label">Inflow</span>
              <span className="m-value">${finances.income.toLocaleString()}</span>
            </div>
          </div>
          <div className="metric-box expense">
            <div className="m-icon"><ArrowDownRight size={18} /></div>
            <div className="m-data">
              <span className="m-label">Outflow</span>
              <span className="m-value">${finances.expenses.toLocaleString()}</span>
            </div>
          </div>
          <div className="metric-box savings">
            <div className="m-icon"><PieChart size={18} /></div>
            <div className="m-data">
              <span className="m-label">Savings Rate</span>
              <span className="m-value">{finances.savingsRate}%</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="tracker-actions">
          <button className="action-btn income" onClick={() => handleOpenModal(undefined, 'income')}>
            <Plus size={16} /> Add Income
          </button>
          <button className="action-btn expense" onClick={() => handleOpenModal(undefined, 'expense')}>
            <Plus size={16} /> Log Expense
          </button>
        </div>

        {/* Spending Analysis */}
        {finances.topCategories.length > 0 && (
          <div className="analysis-section">
            <div className="section-header">
              <h4>Spending Matrix</h4>
            </div>
            <div className="category-bars">
              {finances.topCategories.map(([cat, amt]) => (
                <div key={cat} className="cat-row">
                  <div className="cat-info">
                    <span className="cat-name">{cat}</span>
                    <span className="cat-amt">${amt.toLocaleString()}</span>
                  </div>
                  <div className="cat-bar-bg">
                    <div 
                      className="cat-bar-fill" 
                      style={{ width: `${(amt / finances.expenses) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transaction History */}
        <div className="history-section">
          <div className="section-header">
            <h4>History Matrix</h4>
            <span className="tx-count">{transactions?.length || 0} Records</span>
          </div>
          <div className="transaction-list custom-scrollbar">
            {transactions && transactions.length > 0 ? (
              transactions.map((tx: Transaction) => (
                <div key={tx._id} className={`transaction-item ${tx.type}`}>
                  <div className="tx-type-indicator"></div>
                  <div className="tx-main">
                    <div className="tx-top">
                      <span className="tx-category">{tx.category}</span>
                      <span className="tx-amount">
                        {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                      </span>
                    </div>
                    <div className="tx-bottom">
                      <span className="tx-desc">{tx.description || 'No data provided'}</span>
                      <span className="tx-date">{new Date(tx.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="tx-actions">
                    <button onClick={() => handleOpenModal(tx)} className="tx-edit-btn"><Edit3 size={14} /></button>
                    <button onClick={() => handleDelete(tx._id)} className="tx-delete-btn"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-history">No transaction data detected.</div>
            )}
          </div>
        </div>
      </div>

      {/* Transaction Modal via Portal */}
      {showModal && createPortal(
        <div className="tracker-modal-overlay" onClick={() => setShowModal(false)}>
          <div className={`tracker-modal ${formData.type}-mode`} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="mode-indicator">
                {formData.type === 'income' ? <ArrowUpRight size={24} /> : <ArrowDownRight size={24} />}
              </div>
              <h3>{editingTransaction ? 'Reconfigure Entry' : formData.type === 'income' ? 'Add Income Node' : 'Log Expense Node'}</h3>
              <button onClick={() => setShowModal(false)} className="close-btn"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group-row">
                <div className="form-group flex-1">
                  <label><Database size={14} /> Global Type</label>
                  <select 
                    value={formData.type} 
                    onChange={e => setFormData({...formData, type: e.target.value as 'income' | 'expense'})}
                  >
                    <option value="income">Income (Inflow)</option>
                    <option value="expense">Expense (Outflow)</option>
                  </select>
                </div>
                <div className="form-group flex-1">
                  <label>$ Total Amount</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required 
                    placeholder="0.00"
                    value={formData.amount} 
                    onChange={e => setFormData({...formData, amount: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label><Tag size={14} /> Matrix Category</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Salary, Neural Gear, Sustenance"
                  value={formData.category} 
                  onChange={e => setFormData({...formData, category: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label><FileText size={14} /> Transaction Metadata</label>
                <textarea 
                  placeholder="Optional details for the history log..."
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label><Calendar size={14} /> Temporal Timestamp</label>
                <input 
                  type="date" 
                  required 
                  value={formData.date} 
                  onChange={e => setFormData({...formData, date: e.target.value})}
                />
              </div>

              {feedback && (
                <div className={`form-feedback ${feedback.type}`}>
                  {feedback.type === 'error' && <Database size={12} className="error-icon" />}
                  {feedback.msg}
                </div>
              )}

              <button type="submit" className={`submit-btn ${formData.type}-btn`} disabled={isSubmitting}>
                {isSubmitting ? (
                  <div className="btn-loading"></div>
                ) : (
                  <>
                    <Save size={18} /> {editingTransaction ? 'Execute Reconfiguration' : `Initialize ${formData.type === 'income' ? 'Income' : 'Expense'}`}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        .money-tracker-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .balance-container .balance {
          font-size: 3rem;
          margin: 0.5rem 0;
          color: white;
          text-shadow: 0 0 20px rgba(0, 242, 255, 0.4);
        }

        .trend-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.3rem 0.8rem;
          border-radius: 50px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .trend-badge.positive { background: rgba(0, 255, 136, 0.1); color: #00ff88; }
        .trend-badge.negative { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.8rem;
        }

        .metric-box {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          padding: 0.8rem;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 0.8rem;
          transition: all 0.3s ease;
        }

        .metric-box:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.1);
        }

        .m-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .income .m-icon { background: rgba(0, 255, 136, 0.1); color: #00ff88; }
        .expense .m-icon { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; }
        .savings .m-icon { background: rgba(112, 0, 255, 0.1); color: #7000ff; }

        .m-data { display: flex; flex-direction: column; }
        .m-label { font-size: 0.65rem; color: var(--text-secondary); text-transform: uppercase; }
        .m-value { font-size: 0.9rem; font-weight: 700; color: white; }

        .tracker-actions {
          display: flex;
          gap: 1rem;
        }

        .action-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          padding: 0.8rem;
          border-radius: 12px;
          border: 1px solid transparent;
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .action-btn.income {
          background: rgba(0, 255, 136, 0.1);
          color: #00ff88;
          border-color: rgba(0, 255, 136, 0.2);
        }

        .action-btn.expense {
          background: rgba(255, 77, 77, 0.1);
          color: #ff4d4d;
          border-color: rgba(255, 77, 77, 0.2);
        }

        .action-btn:hover {
          transform: translateY(-2px);
          filter: brightness(1.2);
        }

        /* Analysis Section */
        .analysis-section {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 16px;
          padding: 1rem;
        }

        .category-bars {
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
        }

        .cat-row { display: flex; flex-direction: column; gap: 0.4rem; }
        .cat-info { display: flex; justify-content: space-between; font-size: 0.75rem; }
        .cat-name { color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; }
        .cat-amt { color: white; font-weight: 600; }

        .cat-bar-bg {
          height: 4px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 2px;
          overflow: hidden;
        }

        .cat-bar-fill {
          height: 100%;
          background: var(--premium-gradient);
          box-shadow: 0 0 10px rgba(112, 0, 255, 0.3);
          border-radius: 2px;
          transition: width 1s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        .history-section {
          margin-top: 0.5rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .section-header h4 {
          font-family: var(--font-heading);
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-secondary);
        }

        .tx-count { font-size: 0.7rem; color: var(--text-secondary); }

        .transaction-list {
          max-height: 250px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          padding-right: 0.5rem;
        }

        .transaction-item {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          display: flex;
          align-items: center;
          padding: 0.8rem;
          gap: 1rem;
          transition: all 0.2s ease;
          position: relative;
          overflow: hidden;
        }

        .transaction-item:hover {
          background: rgba(255, 255, 255, 0.04);
          transform: translateX(4px);
        }

        .tx-type-indicator {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
        }

        .income .tx-type-indicator { background: #00ff88; box-shadow: 0 0 10px #00ff88; }
        .expense .tx-type-indicator { background: #ff4d4d; box-shadow: 0 0 10px #ff4d4d; }

        .tx-main { flex: 1; display: flex; flex-direction: column; gap: 0.2rem; }
        .tx-top { display: flex; justify-content: space-between; align-items: center; }
        .tx-category { font-weight: 700; font-size: 0.85rem; color: white; }
        .tx-amount { font-family: var(--font-heading); font-weight: 800; font-size: 0.9rem; }
        .income .tx-amount { color: #00ff88; }
        .expense .tx-amount { color: #ff4d4d; }

        .tx-bottom { display: flex; justify-content: space-between; align-items: center; }
        .tx-desc { font-size: 0.75rem; color: var(--text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
        .tx-date { font-size: 0.7rem; color: var(--text-secondary); opacity: 0.6; }

        .tx-actions {
          display: flex;
          gap: 0.5rem;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .transaction-item:hover .tx-actions { opacity: 1; }

        .tx-edit-btn, .tx-delete-btn {
          background: rgba(255, 255, 255, 0.05);
          border: none;
          color: var(--text-secondary);
          width: 28px;
          height: 28px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .tx-edit-btn:hover { background: rgba(0, 242, 255, 0.1); color: var(--primary-glow); }
        .tx-delete-btn:hover { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; }

        .empty-history {
          text-align: center;
          padding: 2rem;
          color: var(--text-secondary);
          font-size: 0.8rem;
          font-style: italic;
          background: rgba(255, 255, 255, 0.01);
          border: 1px dashed rgba(255, 255, 255, 0.1);
          border-radius: 12px;
        }

        /* Modal Styles */
        .tracker-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(15px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          animation: modalFade 0.3s ease;
        }

        @keyframes modalFade { from { opacity: 0; } to { opacity: 1; } }

        .tracker-modal {
          background: #0a0e14;
          border: 1px solid rgba(255, 255, 255, 0.1);
          width: 90%;
          max-width: 480px;
          border-radius: 28px;
          padding: 2.5rem;
          box-shadow: 0 40px 80px rgba(0,0,0,0.9), 0 0 30px rgba(0, 242, 255, 0.05);
          animation: modalSlide 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          position: relative;
          overflow: hidden;
        }

        .tracker-modal::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: var(--premium-gradient);
        }

        .tracker-modal.income-mode::before { background: linear-gradient(90deg, #00ff88, #00f2ff); }
        .tracker-modal.expense-mode::before { background: linear-gradient(90deg, #ff4d4d, #7000ff); }

        @keyframes modalSlide { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.5rem;
          gap: 1.5rem;
        }

        .mode-indicator {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .income-mode .mode-indicator { background: rgba(0, 255, 136, 0.1); color: #00ff88; border: 1px solid rgba(0, 255, 136, 0.2); }
        .expense-mode .mode-indicator { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; border: 1px solid rgba(255, 77, 77, 0.2); }

        .modal-header h3 { 
          font-family: var(--font-heading); 
          font-size: 1.4rem; 
          color: white; 
          flex: 1;
          line-height: 1.2;
        }
        
        .close-btn { 
          background: rgba(255, 255, 255, 0.05); 
          border: none; 
          color: var(--text-secondary); 
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer; 
          transition: all 0.2s; 
        }
        .close-btn:hover { background: rgba(255, 77, 77, 0.2); color: #ff4d4d; transform: rotate(90deg); }

        .modal-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.6rem; }
        .form-group-row { display: flex; gap: 1.2rem; }
        
        .form-group label {
          font-size: 0.75rem;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 0.6rem;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          font-weight: 600;
        }

        .form-group input, .form-group select, .form-group textarea {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1rem;
          color: white;
          font-family: inherit;
          font-size: 1rem;
          outline: none;
          transition: all 0.3s;
        }

        .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
          border-color: var(--primary-glow);
          background: rgba(0, 242, 255, 0.02);
          box-shadow: 0 0 15px rgba(0, 242, 255, 0.15);
        }

        .form-group textarea { min-height: 100px; resize: none; line-height: 1.5; }

        .submit-btn {
          margin-top: 1rem;
          padding: 1.2rem;
          border: none;
          border-radius: 14px;
          color: white;
          font-weight: 800;
          font-size: 1rem;
          text-transform: uppercase;
          letter-spacing: 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          cursor: pointer;
          transition: all 0.3s;
        }

        .income-btn {
          background: linear-gradient(135deg, #00ff88, #00b35f);
          box-shadow: 0 10px 20px rgba(0, 255, 136, 0.2);
        }

        .expense-btn {
          background: linear-gradient(135deg, #ff4d4d, #b30000);
          box-shadow: 0 10px 20px rgba(255, 77, 77, 0.2);
        }

        .submit-btn:hover {
          transform: translateY(-3px);
          filter: brightness(1.2);
          box-shadow: 0 15px 30px rgba(0,0,0,0.4);
        }

        .submit-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }

        .btn-loading {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .form-feedback { 
          display: flex; 
          align-items: center; 
          justify-content: center;
          gap: 0.6rem;
          font-size: 0.75rem; 
          font-weight: 800; 
          margin-top: 0.5rem;
          width: 100%;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .form-feedback.success { background: rgba(0, 255, 136, 0.1); color: #00ff88; border: 1px solid rgba(0, 255, 136, 0.2); }
        .form-feedback.error { 
          color: #ff3366; 
          border: 1px solid rgba(255, 51, 102, 0.4);
          padding: 0.5rem 1rem;
          border-radius: 12px;
          background: rgba(255, 51, 102, 0.08);
          box-shadow: 0 0 15px rgba(255, 51, 102, 0.1);
          animation: errorSlide 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        @keyframes errorSlide {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .error-icon { animation: pulse 2s infinite; }
        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }

        .submit-btn:active { transform: translateY(0); }

        .flex-1 { flex: 1; }

        /* Custom Scrollbar */
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.02); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--primary-glow); }

        .loading-ring {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(0, 242, 255, 0.1);
          border-top-color: var(--primary-glow);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </ModuleCard>
  );
};

export default MoneyTracker;
