import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Activity, Heart, Moon, Zap, Footprints, Droplet, Smile, 
  TrendingUp, TrendingDown, Clock, Plus, Search, Trash2, 
  Edit3, X, Save, Info, ChevronRight, BarChart3, RefreshCcw
} from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import ModuleCard from './ModuleCard';
import { useLifeData } from '../hooks/useLifeData';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

interface HealthLog {
  date: string;
  heartRate: number;
  sleep: number;
  steps: number;
  calories: number;
  hydration: number;
  mood: 'excellent' | 'good' | 'neutral' | 'low' | 'stressed';
  notes: string;
}

const HealthTracker: React.FC = () => {
  const { data, loading, addHealthLog, updateHealthLog, deleteHealthLog, refreshData } = useLifeData();
  const [showModal, setShowModal] = useState(false);
  const [editingLog, setEditingLog] = useState<{ log: HealthLog, index: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  
  const [viewRange, setViewRange] = useState<'week' | 'month'>('week');
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState<HealthLog>({
    date: new Date().toISOString().split('T')[0],
    heartRate: 72, sleep: 8, steps: 0, calories: 0, hydration: 0, mood: 'neutral', notes: ''
  });

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowModal(false); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const logs = useMemo(() => {
    if (!data?.healthLogs) return [];
    return [...data.healthLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [data]);

  const todayLog = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return logs.find(l => l.date === todayStr) || logs[0] || null;
  }, [logs]);

  const trends = useMemo(() => {
    if (logs.length < 2) return null;
    const [curr, prev] = logs;
    return {
      heartRate: curr.heartRate - prev.heartRate,
      sleep: Number((curr.sleep - prev.sleep).toFixed(1)),
      steps: curr.steps - prev.steps
    };
  }, [logs]);

  const chartData = useMemo(() => {
    const last7 = [...logs].reverse().slice(-7);
    return {
      labels: last7.map(l => l.date.split('-').slice(1).join('/')),
      datasets: [
        {
          label: 'Sleep (hrs)', data: last7.map(l => l.sleep),
          borderColor: '#7000ff', backgroundColor: 'rgba(112, 0, 255, 0.1)', fill: true, tension: 0.4, yAxisID: 'y'
        },
        {
          label: 'Steps (k)', data: last7.map(l => l.steps / 1000),
          borderColor: '#00f2ff', backgroundColor: 'rgba(0, 242, 255, 0.1)', fill: true, tension: 0.4, yAxisID: 'y1'
        }
      ]
    };
  }, [logs]);

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a1f2e' } },
    scales: {
      x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 10 } } },
      y: { position: 'left' as const, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#7000ff', font: { size: 10 } } },
      y1: { position: 'right' as const, grid: { display: false }, ticks: { color: '#00f2ff', font: { size: 10 } } }
    }
  };

  const insights = useMemo(() => {
    if (logs.length < 2) return ["Log more entries to see trends."];
    const list = [];
    if (trends) {
      if (trends.sleep > 0) list.push(`You slept ${trends.sleep} hours longer than yesterday.`);
      else if (trends.sleep < 0) list.push(`You slept ${Math.abs(trends.sleep)} hours less than yesterday.`);
      
      if (trends.steps > 0) list.push(`Your step count is up by ${trends.steps.toLocaleString()} compared to yesterday.`);
    }
    const today = logs[0];
    if (today.hydration < 2000) list.push("Daily hydration is below average. Try to drink more water.");
    return list;
  }, [logs, trends]);

  const handleOpenModal = (index?: number) => {
    setFeedback(null);
    if (index !== undefined) {
      const log = logs[index];
      const originalIndex = data.healthLogs.indexOf(log);
      setEditingLog({ log, index: originalIndex });
      setFormData(log);
    } else {
      setEditingLog(null);
      setFormData({ date: new Date().toISOString().split('T')[0], heartRate: 72, sleep: 8, steps: 0, calories: 0, hydration: 0, mood: 'neutral', notes: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    
    // Simple validation
    if (!formData.date) {
      setFeedback({ type: 'error', message: 'Date is required for archiving.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = editingLog 
        ? await updateHealthLog(editingLog.index, formData) 
        : await addHealthLog(formData);
      
      if (result.success) {
        setFeedback({ type: 'success', message: 'Biometric record synchronized.' });
        setTimeout(() => { 
          setShowModal(false); 
          setFeedback(null);
        }, 1000);
      } else {
        setFeedback({ type: 'error', message: result.error || 'The system rejected the archive command.' });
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

  const handleSync = async () => {
    setIsSyncing(true);
    await refreshData();
    setTimeout(() => { setIsSyncing(false); }, 1000);
  };

  const getMoodColor = (mood: string) => {
    const colors: any = { excellent: '#10b981', good: '#3b82f6', neutral: '#94a3b8', low: '#f59e0b', stressed: '#ef4444' };
    return colors[mood] || '#fff';
  };

  if (loading || !data) return <ModuleCard icon={Activity} title="Health Tracker" id="health"><div className="loader">Loading...</div></ModuleCard>;

  return (
    <ModuleCard icon={Activity} title="Health Tracker" id="health-tracker">
      <div className="health-container">
        
        <div className="health-header">
          <div className="header-info">
            <h1>Health Summary</h1>
            <p className="status-badge">System Status: Active</p>
          </div>
          <div className="header-actions">
            <button className="btn-secondary" onClick={handleSync} disabled={isSyncing}>
              <RefreshCcw size={14} className={isSyncing ? 'spinning' : ''} /> {isSyncing ? 'Syncing...' : 'Sync Data'}
            </button>
            <button className="btn-primary" onClick={() => handleOpenModal()}>
              <Plus size={14} /> Add Entry
            </button>
          </div>
        </div>

        <div className="metrics-grid">
          {[
            { label: 'Heart Rate', val: todayLog?.heartRate, unit: 'BPM', icon: Heart, color: '#ef4444', trend: trends?.heartRate },
            { label: 'Sleep', val: todayLog?.sleep, unit: 'HRS', icon: Moon, color: '#8b5cf6', trend: trends?.sleep },
            { label: 'Daily Steps', val: todayLog?.steps?.toLocaleString(), unit: '', icon: Footprints, color: '#06b6d4', trend: trends?.steps },
            { label: 'Hydration', val: todayLog?.hydration, unit: 'ML', icon: Droplet, color: '#3b82f6' },
            { label: 'Energy Burn', val: todayLog?.calories, unit: 'KCAL', icon: Zap, color: '#f59e0b' },
            { label: 'Daily Mood', val: todayLog?.mood?.toUpperCase(), unit: '', icon: Smile, color: getMoodColor(todayLog?.mood || '') }
          ].map((m, i) => (
            <div key={i} className="metric-card">
              <div className="card-top">
                <m.icon size={16} color={m.color} />
                <span className="card-label">{m.label}</span>
              </div>
              <div className="card-value">
                {m.val || '---'} <span className="card-unit">{m.unit}</span>
              </div>
              {m.trend !== undefined && m.trend !== 0 && (
                <div className={`card-trend ${m.trend > 0 ? 'up' : 'down'}`}>
                  {m.trend > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {Math.abs(m.trend)}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="dashboard-row">
          <div className="chart-section">
            <div className="section-header">
              <BarChart3 size={16} className="text-secondary" />
              <span>Weekly Trends</span>
              <div className="range-toggle">
                <button className={viewRange === 'week' ? 'active' : ''} onClick={() => setViewRange('week')}>7 Days</button>
                <button className={viewRange === 'month' ? 'active' : ''} onClick={() => setViewRange('month')}>30 Days</button>
              </div>
            </div>
            <div className="chart-container">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>

          <div className="insights-section">
            <div className="section-header">
              <Info size={16} className="text-secondary" />
              <span>Health Insights</span>
            </div>
            <div className="insights-list">
              {insights.map((text, i) => (
                <div key={i} className="insight-card">
                  <ChevronRight size={14} className="text-primary" />
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="history-section">
          <div className="section-header">
            <Clock size={16} className="text-secondary" />
            <span>Recent History</span>
            <div className="history-search">
              <Search size={14} />
              <input placeholder="Search dates..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </div>
          <div className="history-table">
            {logs.filter(l => l.date?.includes(searchQuery)).slice(0, 5).map((l, i) => (
              <div key={i} className="history-row">
                <span className="h-date">{l.date}</span>
                <span className="h-metrics"><Heart size={10} /> {l.heartRate} bpm | <Moon size={10} /> {l.sleep} hrs</span>
                <span className="h-mood" style={{ color: getMoodColor(l.mood) }}>{l.mood}</span>
                <div className="h-actions">
                  <button onClick={() => handleOpenModal(logs.indexOf(l))}><Edit3 size={14} /></button>
                  <button onClick={() => deleteHealthLog(logs.indexOf(l))} className="btn-delete"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {showModal && createPortal(
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingLog ? 'Edit Entry' : 'New Health Entry'}</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="entry-form">
              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Date</label>
                  <input type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
                </div>
                <div className="form-group flex-1">
                  <label>Mood</label>
                  <select value={formData.mood} onChange={e => setFormData({...formData, mood: e.target.value as any})}>
                    {['excellent', 'good', 'neutral', 'low', 'stressed'].map(mood => <option key={mood} value={mood}>{mood.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-grid">
                {[
                  { id: 'heartRate', label: 'Heart Rate (BPM)', type: 'number' },
                  { id: 'sleep', label: 'Sleep (HRS)', type: 'number', step: '0.1' },
                  { id: 'steps', label: 'Steps', type: 'number' },
                  { id: 'hydration', label: 'Hydration (ML)', type: 'number' },
                  { id: 'calories', label: 'Calories', type: 'number' }
                ].map(f => (
                  <div key={f.id} className="form-group">
                    <label>{f.label}</label>
                    <input 
                      type={f.type} 
                      step={f.step} 
                      value={(formData as any)[f.id] ?? ''} 
                      onChange={e => {
                        const val = e.target.value;
                        setFormData({
                          ...formData, 
                          [f.id]: f.type === 'number' ? (val === '' ? 0 : parseFloat(val)) : val
                        });
                      }} 
                    />
                  </div>
                ))}
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="How are you feeling today?" rows={2} />
              </div>
              {feedback && (
                <span className={`feedback-msg ${feedback.type}`}>
                  {feedback.type === 'error' && <Activity size={12} className="error-icon" />}
                  {feedback.message}
                </span>
              )}
              <button type="submit" className="btn-submit" disabled={isSubmitting}>
                <Save size={18} /> {isSubmitting ? 'Saving...' : 'Save Health Entry'}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        .health-container { display: flex; flex-direction: column; gap: 1.5rem; color: #fff; padding: 0.5rem; }
        .text-secondary { color: rgba(255,255,255,0.4); }
        .text-primary { color: #3b82f6; }

        .health-header { display: flex; justify-content: space-between; align-items: flex-start; }
        .header-info h1 { font-size: 1.25rem; font-weight: 700; margin: 0; color: #fff; }
        .status-badge { font-size: 0.7rem; color: #10b981; margin: 0.25rem 0 0; font-weight: 600; }
        .header-actions { display: flex; gap: 0.75rem; }

        .btn-primary, .btn-secondary, .btn-submit { padding: 0.6rem 1rem; border-radius: 8px; font-size: 0.8rem; font-weight: 600; cursor: pointer; border: none; display: flex; align-items: center; gap: 0.5rem; transition: 0.2s; }
        .btn-primary { background: #3b82f6; color: #fff; }
        .btn-primary:hover { background: #2563eb; }
        .btn-secondary { background: rgba(255,255,255,0.05); color: #fff; border: 1px solid rgba(255,255,255,0.1); }
        .btn-secondary:hover { background: rgba(255,255,255,0.1); }

        .metrics-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 1rem; }
        .metric-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 1rem; display: flex; flex-direction: column; gap: 0.5rem; transition: transform 0.2s; }
        .metric-card:hover { transform: translateY(-2px); border-color: rgba(255,255,255,0.15); }
        .card-top { display: flex; align-items: center; gap: 0.5rem; }
        .card-label { font-size: 0.65rem; font-weight: 700; color: rgba(255,255,255,0.5); text-transform: uppercase; }
        .card-value { font-size: 1.4rem; font-weight: 700; display: flex; align-items: baseline; gap: 0.25rem; }
        .card-unit { font-size: 0.7rem; color: rgba(255,255,255,0.3); }
        .card-trend { font-size: 0.65rem; display: flex; align-items: center; gap: 0.2rem; font-weight: 700; }
        .card-trend.up { color: #10b981; }
        .card-trend.down { color: #ef4444; }

        .dashboard-row { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; }
        .section-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
        .section-header span { font-size: 0.85rem; font-weight: 700; color: rgba(255,255,255,0.7); text-transform: uppercase; }

        .chart-section, .insights-section, .history-section { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; padding: 1.25rem; }
        .range-toggle { margin-left: auto; display: flex; background: rgba(255,255,255,0.05); padding: 2px; border-radius: 6px; }
        .range-toggle button { padding: 0.25rem 0.6rem; font-size: 0.65rem; font-weight: 600; border: none; background: none; color: rgba(255,255,255,0.4); cursor: pointer; border-radius: 4px; }
        .range-toggle button.active { background: #3b82f6; color: #fff; }
        .chart-container { height: 160px; }

        .insights-list { display: flex; flex-direction: column; gap: 0.75rem; }
        .insight-card { display: flex; gap: 0.75rem; padding: 0.75rem; background: rgba(255,255,255,0.03); border-radius: 10px; align-items: flex-start; }
        .insight-card p { font-size: 0.8rem; line-height: 1.4; margin: 0; color: rgba(255,255,255,0.8); }

        .history-search { margin-left: auto; display: flex; align-items: center; gap: 0.5rem; background: rgba(255,255,255,0.05); padding: 0.4rem 0.75rem; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); width: 180px; }
        .history-search input { background: none; border: none; color: #fff; font-size: 0.75rem; outline: none; width: 100%; }
        .history-table { display: flex; flex-direction: column; gap: 0.5rem; }
        .history-row { display: flex; align-items: center; gap: 1rem; padding: 0.75rem 1rem; background: rgba(255,255,255,0.01); border-radius: 10px; border: 1px solid rgba(255,255,255,0.03); font-size: 0.8rem; }
        .h-date { font-weight: 700; width: 85px; }
        .h-metrics { flex: 1; color: rgba(255,255,255,0.5); display: flex; align-items: center; gap: 0.5rem; }
        .h-mood { width: 70px; text-transform: uppercase; font-size: 0.65rem; font-weight: 800; }
        .h-actions { display: flex; gap: 0.5rem; }
        .h-actions button { background: none; border: none; color: rgba(255,255,255,0.4); cursor: pointer; }
        .h-actions button:hover { color: #fff; }
        .h-actions .btn-delete:hover { color: #ef4444; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { background: #0f172a; width: 90%; max-width: 500px; padding: 2rem; border-radius: 20px; border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
        .modal-header h2 { font-size: 1.25rem; font-weight: 700; margin: 0; }
        .btn-close { background: none; border: none; color: rgba(255,255,255,0.4); cursor: pointer; }
        .entry-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .form-row { display: flex; gap: 1rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
        .form-group label { font-size: 0.7rem; font-weight: 700; color: rgba(255,255,255,0.5); text-transform: uppercase; }
        .form-group input, .form-group select, .form-group textarea { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 0.7rem; color: #fff; font-size: 0.85rem; outline: none; }
        .form-group input:focus { border-color: #3b82f6; }
        .flex-1 { flex: 1; }
        .btn-submit { width: 100%; justify-content: center; margin-top: 0.5rem; background: #3b82f6; }
        .feedback-msg { 
            display: flex; 
            align-items: center; 
            justify-content: center;
            gap: 0.6rem;
            font-size: 0.7rem; 
            font-weight: 800; 
            margin-top: 0.5rem;
            width: 100%;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .feedback-msg.success { color: #10b981; }
        .feedback-msg.error { 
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

        .error-icon { animation: beat 1s infinite alternate; }
        @keyframes beat { from { transform: scale(1); } to { transform: scale(1.2); } }

        .spinning { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        @media (max-width: 1024px) { .dashboard-row { grid-template-columns: 1fr; } }
        @media (max-width: 640px) { .metrics-grid { grid-template-columns: 1fr 1fr; } .history-metrics { display: none; } }
      `}</style>
    </ModuleCard>
  );
};

export default HealthTracker;
