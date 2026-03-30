import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  RefreshCw, CheckCircle2, Flame, Plus, Clock, 
  Settings, Trash2, X, Save, Calendar, 
  ChevronRight, Layout, Info, Award
} from 'lucide-react';
import ModuleCard from './ModuleCard';
import { useLifeData } from '../hooks/useLifeData';

interface Habit {
  name: string;
  category: string;
  frequency: 'daily' | 'weekly' | 'custom';
  time: string;
  notes: string;
  streak: number;
  completedDates: string[];
}

const HabitBuilder: React.FC = () => {
  const { data, loading, addHabit, updateHabit, deleteHabit, toggleHabitCompletion } = useLifeData();
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<{ habit: Habit, index: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const [formData, setFormData] = useState<Habit>({
    name: '',
    category: 'Wellness',
    frequency: 'daily',
    time: '08:00',
    notes: '',
    streak: 0,
    completedDates: []
  });

  const habits = useMemo(() => data?.habits || [], [data]);

  const stats = useMemo(() => {
    if (habits.length === 0) return { total: 0, completedToday: 0, bestStreak: 0 };
    return {
      total: habits.length,
      completedToday: habits.filter((h: any) => h.completedDates?.includes(todayStr)).length,
      bestStreak: Math.max(...habits.map((h: any) => h.streak || 0), 0)
    };
  }, [habits, todayStr]);

  const last7Days = useMemo(() => {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  }, []);

  const handleOpenModal = (index?: number) => {
    setFeedback(null);
    if (index !== undefined) {
      setEditingHabit({ habit: habits[index], index });
      setFormData(habits[index]);
    } else {
      setEditingHabit(null);
      setFormData({
        name: '',
        category: 'Wellness',
        frequency: 'daily',
        time: '08:00',
        notes: '',
        streak: 0,
        completedDates: []
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const result = editingHabit 
        ? await updateHabit(editingHabit.index, formData)
        : await addHabit(formData);
      
      if (result.success) {
        setFeedback({ type: 'success', message: 'Habit configuration updated.' });
        setTimeout(() => setShowModal(false), 800);
      } else {
        setFeedback({ type: 'error', message: result.error || 'Calibration failed.' });
      }
    } catch (err: any) {
      console.error(`[LifeOS] Neural Path Fault:`, err);
      setFeedback({ 
        type: 'error', 
        message: 'NEURAL LINK FAILED: VERIFY CONNECTION http://localhost:5000/api/health.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !data) return <ModuleCard icon={RefreshCw} title="Habit Builder" id="habit-builder"><div className="loader">Syncing Neural Pathways...</div></ModuleCard>;

  return (
    <ModuleCard icon={RefreshCw} title="Habit Builder" id="habit-builder">
      <div className="habit-dashboard">
        
        {/* Summary Bar */}
        <div className="habit-summary">
          <div className="summary-item">
            <span className="s-label">ACTIVE ORBITS</span>
            <span className="s-value">{stats.total}</span>
          </div>
          <div className="summary-item">
            <span className="s-label">COMPLETED TODAY</span>
            <span className="s-value">{stats.completedToday}</span>
            <div className="s-progress">
              <div className="s-bar" style={{ width: `${(stats.completedToday / (stats.total || 1)) * 100}%` }} />
            </div>
          </div>
          <div className="summary-item">
            <span className="s-label">MAX STREAK</span>
            <span className="s-value streak-glow"><Flame size={14} /> {stats.bestStreak}</span>
          </div>
          <button className="add-habit-btn" onClick={() => handleOpenModal()}>
            <Plus size={16} /> NEW HABIT
          </button>
        </div>

        {/* Habit Cards */}
        <div className="habits-grid">
          {habits.map((h: any, idx: number) => {
            const isDoneToday = h.completedDates?.includes(todayStr);
            return (
              <div key={idx} className={`habit-card ${isDoneToday ? 'is-done' : ''}`}>
                <div className="h-card-header">
                  <div className="h-category-tag">{h.category}</div>
                  <div className="h-actions">
                    <button onClick={() => handleOpenModal(idx)}><Settings size={14} /></button>
                    <button onClick={() => deleteHabit(idx)} className="del"><Trash2 size={14} /></button>
                  </div>
                </div>
                
                <div className="h-card-body" onClick={() => toggleHabitCompletion(idx, todayStr, !isDoneToday)}>
                  <div className={`h-check ${isDoneToday ? 'checked' : ''}`}>
                    <CheckCircle2 size={24} />
                  </div>
                  <div className="h-main-info">
                    <h3 className="h-name">{h.name}</h3>
                    <div className="h-meta">
                      <span><Clock size={12} /> {h.time}</span>
                      <span><Layout size={12} /> {h.frequency}</span>
                    </div>
                  </div>
                  <div className="h-streak-badge">
                    <Flame size={14} />
                    <span>{h.streak}</span>
                  </div>
                </div>

                <div className="h-card-footer">
                  <div className="h-history-dots">
                    {last7Days.map(date => (
                      <div 
                        key={date} 
                        className={`dot ${h.completedDates?.includes(date) ? 'filled' : ''} ${date === todayStr ? 'today' : ''}`}
                        title={date}
                      />
                    ))}
                  </div>
                  <span className="h-history-label">LAST 7 DAYS</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showModal && createPortal(
        <div className="habit-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="habit-modal" onClick={e => e.stopPropagation()}>
            <div className="m-header">
              <RefreshCw size={24} className="m-icon" />
              <div className="m-text">
                <h3>{editingHabit ? 'Recalibrate Habit' : 'Initialize New Habit'}</h3>
                {feedback && (
                  <span className={`m-feedback ${feedback.type}`}>
                    {feedback.type === 'error' && <RefreshCw size={12} className="error-icon" />}
                    {feedback.message}
                  </span>
                )}
              </div>
              <button className="m-close" onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>

            <form onSubmit={handleSubmit} className="habit-form">
              <div className="f-group">
                <label>Habit Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. System Optimization" 
                  required 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>

              <div className="f-row">
                <div className="f-group flex-1">
                  <label>Category</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option value="Wellness">Wellness</option>
                    <option value="Focus">Focus</option>
                    <option value="Strategy">Strategy</option>
                    <option value="Learn">Learn</option>
                    <option value="Social">Social</option>
                  </select>
                </div>
                <div className="f-group flex-1">
                  <label>Frequency</label>
                  <select value={formData.frequency} onChange={e => setFormData({...formData, frequency: e.target.value as any})}>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              <div className="f-row">
                <div className="f-group flex-1">
                  <label>Scheduled Time</label>
                  <input 
                    type="time" 
                    value={formData.time}
                    onChange={e => setFormData({...formData, time: e.target.value})}
                  />
                </div>
                <div className="f-group flex-1">
                  <label>Current Streak (Initial)</label>
                  <input 
                    type="number" 
                    value={formData.streak}
                    onChange={e => setFormData({...formData, streak: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="f-group">
                <label>Neural Notes</label>
                <textarea 
                  rows={2}
                  placeholder="Additional parameters..."
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              <button type="submit" className="m-submit-btn" disabled={isSubmitting}>
                <Save size={18} /> {isSubmitting ? 'CALIBRATING...' : 'COMMIT HABIT'}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        .habit-dashboard { display: flex; flex-direction: column; gap: 1.5rem; color: white; }

        /* Summary */
        .habit-summary { 
          display: flex; gap: 2rem; align-items: center; 
          background: rgba(255,255,255,0.02); padding: 1.2rem 2rem; 
          border-radius: 20px; border: 1px solid rgba(255,255,255,0.05);
        }
        .summary-item { display: flex; flex-direction: column; gap: 0.3rem; min-width: 120px; }
        .s-label { font-size: 0.6rem; font-weight: 800; letter-spacing: 1px; color: var(--text-secondary); }
        .s-value { font-size: 1.4rem; font-weight: 900; display: flex; align-items: center; gap: 0.5rem; }
        .streak-glow { color: #ffaa00; text-shadow: 0 0 10px rgba(255, 170, 0, 0.3); }
        .s-progress { height: 4px; background: rgba(255,255,255,0.05); border-radius: 2px; margin-top: 0.2rem; }
        .s-bar { height: 100%; background: var(--primary-glow); border-radius: 2px; box-shadow: 0 0 10px rgba(0, 242, 255, 0.5); transition: 0.5s; }
        .add-habit-btn { margin-left: auto; background: var(--premium-gradient); border: none; padding: 0.8rem 1.5rem; border-radius: 12px; color: white; font-weight: 800; font-size: 0.75rem; cursor: pointer; display: flex; align-items: center; gap: 0.6rem; transition: 0.3s; }
        .add-habit-btn:hover { transform: translateY(-2px); filter: brightness(1.2); }

        /* Grid */
        .habits-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.2rem; }
        .habit-card { 
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); 
          border-radius: 20px; padding: 1.2rem; display: flex; flex-direction: column; gap: 1rem;
          transition: 0.3s;
        }
        .habit-card:hover { transform: translateY(-3px); background: rgba(255,255,255,0.04); }
        .habit-card.is-done { border-color: rgba(16, 185, 129, 0.3); background: rgba(16, 185, 129, 0.05); }

        .h-card-header { display: flex; justify-content: space-between; align-items: center; }
        .h-category-tag { font-size: 0.6rem; font-weight: 800; text-transform: uppercase; background: rgba(255,255,255,0.1); padding: 2px 8px; border-radius: 6px; color: var(--text-secondary); }
        .h-actions { display: flex; gap: 0.5rem; }
        .h-actions button { background: none; border: none; color: var(--text-secondary); cursor: pointer; opacity: 0.5; transition: 0.2s; }
        .h-actions button:hover { opacity: 1; color: white; }
        .h-actions button.del:hover { color: #ff4d4d; }

        .h-card-body { display: flex; align-items: center; gap: 1rem; cursor: pointer; }
        .h-check { 
          width: 48px; height: 48px; border-radius: 14px; 
          border: 2px solid rgba(255,255,255,0.1); 
          display: flex; align-items: center; justify-content: center;
          color: rgba(255,255,255,0.1); transition: 0.3s;
        }
        .h-check.checked { background: #10b981; border-color: #10b981; color: white; box-shadow: 0 0 20px rgba(16, 185, 129, 0.4); }
        .h-main-info { flex: 1; }
        .h-name { margin: 0; font-size: 1.1rem; font-weight: 800; }
        .h-meta { display: flex; gap: 0.8rem; margin-top: 0.3rem; }
        .h-meta span { font-size: 0.65rem; color: var(--text-secondary); display: flex; align-items: center; gap: 0.3rem; }
        .h-streak-badge { background: rgba(255,170,0,0.1); color: #ffaa00; padding: 4px 10px; border-radius: 10px; display: flex; align-items: center; gap: 0.4rem; font-weight: 800; font-size: 0.8rem; }

        .h-card-footer { display: flex; flex-direction: column; gap: 0.5rem; }
        .h-history-dots { display: flex; gap: 4px; }
        .dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,0.05); }
        .dot.filled { background: #10b981; box-shadow: 0 0 5px rgba(16, 185, 129, 0.5); }
        .dot.today { border: 1px solid white; }
        .h-history-label { font-size: 0.55rem; font-weight: 800; color: var(--text-secondary); letter-spacing: 1px; }

        /* Modal */
        .habit-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .habit-modal { background: #0d1117; border: 1px solid rgba(255,255,255,0.1); width: 90%; max-width: 500px; padding: 2.5rem; border-radius: 24px; }
        .m-header { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem; }
        .m-icon { color: var(--primary-glow); }
        .m-text { flex: 1; }
        .m-text h3 { margin: 0; font-family: var(--font-heading); font-size: 1.4rem; }
        .m-feedback { 
          display: flex; 
          align-items: center; 
          gap: 0.6rem;
          font-size: 0.75rem; 
          font-weight: 800; 
          margin-top: 0.3rem;
          width: fit-content;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .m-feedback.success { color: #10b981; }
        .m-feedback.error { 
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

        .error-icon { animation: spin 2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .m-close { background: none; border: none; color: var(--text-secondary); cursor: pointer; }

        .habit-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .f-group { display: flex; flex-direction: column; gap: 0.6rem; }
        .f-group label { font-size: 0.7rem; color: var(--text-secondary); text-transform: uppercase; font-weight: 800; letter-spacing: 1px; }
        .f-group input, .f-group select, .f-group textarea {
            background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px; padding: 0.8rem; color: white; outline: none; transition: 0.2s;
        }
        .f-group input:focus { border-color: var(--primary-glow); box-shadow: 0 0 15px rgba(0, 242, 255, 0.1); }
        .f-row { display: flex; gap: 1.2rem; }
        .flex-1 { flex: 1; }
        .m-submit-btn {
            margin-top: 1rem; background: var(--premium-gradient); border: none; border-radius: 14px;
            color: white; padding: 1.2rem; font-weight: 800; text-transform: uppercase;
            cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 1rem;
            transition: 0.3s;
        }
        .m-submit-btn:hover { transform: translateY(-3px); box-shadow: 0 10px 30px rgba(124, 58, 237, 0.3); }

        .loader { text-align: center; padding: 3rem; color: var(--primary-glow); font-weight: 800; }

        @media (max-width: 768px) {
          .habit-summary { flex-direction: column; align-items: flex-start; gap: 1rem; }
          .habits-grid { grid-template-columns: 1fr; }
          .f-row { flex-direction: column; }
        }
      `}</style>
    </ModuleCard>
  );
};

export default HabitBuilder;
