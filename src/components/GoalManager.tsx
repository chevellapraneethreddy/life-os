import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Target as TargetIcon, 
  Plus, 
  Search, 
  Filter, 
  ChevronRight, 
  Calendar, 
  Trophy, 
  Activity, 
  Edit3, 
  Trash2, 
  X, 
  Save, 
  TrendingUp,
  Briefcase,
  Heart,
  Zap,
  DollarSign,
  GraduationCap
} from 'lucide-react';
import ModuleCard from './ModuleCard';
import { useLifeData } from '../hooks/useLifeData';
import { 
  Chart as ChartJS, 
  RadialLinearScale, 
  PointElement, 
  LineElement, 
  Filler, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface Goal {
  title: string;
  category: string;
  progress: number;
  targetValue: number;
  currentValue: number;
  deadline: string;
  description: string;
  status: 'active' | 'completed' | 'failed';
  color: string;
}

const CATEGORIES = [
  { id: 'career', label: 'Career', icon: Briefcase, color: '#00f2ff' },
  { id: 'health', label: 'Health', icon: Heart, color: '#ff4d4d' },
  { id: 'finance', label: 'Finance', icon: DollarSign, color: '#00ff88' },
  { id: 'skills', label: 'Skills', icon: GraduationCap, color: '#7000ff' },
  { id: 'personal', label: 'Personal', icon: Zap, color: '#ffb300' }
];

const GoalManager: React.FC = () => {
  const { data, loading, addGoal, updateGoal, deleteGoal } = useLifeData();
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<{ goal: Goal, index: number } | null>(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'progress' | 'title'>('deadline');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState<Goal>({
    title: '',
    category: 'career',
    progress: 0,
    targetValue: 100,
    currentValue: 0,
    deadline: new Date().toISOString().split('T')[0],
    description: '',
    status: 'active',
    color: '#00f2ff'
  });

  // Esc key listener
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const metrics = useMemo(() => {
    const goals = data?.goals || [];
    const active = goals.filter((g: any) => g.status === 'active').length;
    const completed = goals.filter((g: any) => g.status === 'completed').length;
    const totalProgress = goals.length > 0 ? Math.round(goals.reduce((sum: number, g: any) => sum + (g.progress || 0), 0) / goals.length) : 0;
    
    return {
      total: goals.length,
      active,
      completed,
      progress: totalProgress
    };
  }, [data]);

  const filteredGoals = useMemo(() => {
    let goals = data?.goals || [];
    
    // Filter Matrix
    if (filter !== 'all') {
      goals = goals.filter((g: any) => g.category === filter);
    }
    if (searchQuery) {
      goals = goals.filter((g: any) => g.title?.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    // Sort Matrix
    return [...goals].sort((a: any, b: any) => {
      if (sortBy === 'deadline') return new Date(a.deadline || 0).getTime() - new Date(b.deadline || 0).getTime();
      if (sortBy === 'progress') return b.progress - a.progress;
      return a.title.localeCompare(b.title);
    });
  }, [data, filter, searchQuery, sortBy]);

  const radarData = useMemo(() => {
    const catStats = CATEGORIES.map(cat => {
      const catGoals = data?.goals?.filter((g: any) => g.category === cat.id) || [];
      const avgProgress = catGoals.length > 0 ? catGoals.reduce((sum: number, g: any) => sum + (g.progress || 0), 0) / catGoals.length : 0;
      return avgProgress;
    });

    return {
      labels: CATEGORIES.map(c => c.label),
      datasets: [
        {
          label: 'Neural Balance',
          data: catStats,
          backgroundColor: 'rgba(112, 0, 255, 0.2)',
          borderColor: '#7000ff',
          borderWidth: 2,
          pointBackgroundColor: '#7000ff',
        }
      ]
    };
  }, [data]);

  const radarOptions = {
    scales: {
      r: {
        angleLines: { color: 'rgba(255, 255, 255, 0.05)' },
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        pointLabels: { color: 'rgba(255, 255, 255, 0.5)', font: { size: 10 } },
        ticks: { display: false },
        suggestedMin: 0,
        suggestedMax: 100
      }
    },
    plugins: { legend: { display: false } },
    maintainAspectRatio: false
  };

  const handleOpenModal = (index?: number) => {
    if (index !== undefined) {
      const goal = data.goals[index];
      setEditingGoal({ goal, index });
      setFormData(goal);
    } else {
      setEditingGoal(null);
      setFormData({
        title: '',
        category: 'career',
        progress: 0,
        targetValue: 100,
        currentValue: 0,
        deadline: new Date().toISOString().split('T')[0],
        description: '',
        status: 'active',
        color: '#00f2ff'
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    
    // Auto-calculate progress
    const progress = Math.round((formData.currentValue / (formData.targetValue || 1)) * 100);
    const updatedData = { ...formData, progress, color: CATEGORIES.find(c => c.id === formData.category)?.color || '#00f2ff' };

    try {
      let result;
      if (editingGoal) {
        result = await updateGoal(editingGoal.index, updatedData);
      } else {
        result = await addGoal(updatedData);
      }
      
      if (result.success) {
        setFeedback({ type: 'success', message: 'Mission vector established.' });
        setTimeout(() => setShowModal(false), 1000);
      } else {
        setFeedback({ type: 'error', message: result.error || 'Vector alignment failed.' });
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

  if (loading || !data) {
    return (
      <ModuleCard icon={TargetIcon} title="Goal Manager" id="goal-manager">
        <div className="flex items-center justify-center h-64">
          <div className="neural-loader">Initializing Matrix...</div>
        </div>
      </ModuleCard>
    );
  }

  return (
    <ModuleCard icon={TargetIcon} title="Mission Control" drift="0.04" id="goal-manager">
      <div className="goal-dashboard">
        
        {/* Top Summary Metrics */}
        <div className="goal-summary-grid">
          <div className="summary-card">
            <TargetIcon size={20} className="icon-blue" />
            <div className="summary-data">
              <span className="summary-label">Total Missions</span>
              <span className="summary-value">{metrics.total}</span>
            </div>
          </div>
          <div className="summary-card">
            <Activity size={20} className="icon-purple" />
            <div className="summary-data">
              <span className="summary-label">Active Matrix</span>
              <span className="summary-value">{metrics.active}</span>
            </div>
          </div>
          <div className="summary-card">
            <Trophy size={20} className="icon-green" />
            <div className="summary-data">
              <span className="summary-label">Completed</span>
              <span className="summary-value">{metrics.completed}</span>
            </div>
          </div>
          <div className="summary-card">
            <TrendingUp size={20} className="icon-cyan" />
            <div className="summary-data">
              <span className="summary-label">Net Progress</span>
              <span className="summary-value">{metrics.progress}%</span>
            </div>
          </div>
        </div>

        <div className="goal-main-layout">
          {/* Left Column: Explorer */}
          <div className="goal-explorer">
            <div className="explorer-controls">
              <div className="controls-row">
                <div className="search-bar">
                  <Search size={16} />
                  <input 
                    type="text" 
                    placeholder="Scan Mission Database..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="sort-select">
                  <Filter size={14} />
                  <select value={sortBy} onChange={e => setSortBy(e.target.value as any)}>
                    <option value="deadline">Temporal Close</option>
                    <option value="progress">Sync Magnitude</option>
                    <option value="title">Neural Designator</option>
                  </select>
                </div>
              </div>
              <div className="filter-chips custom-scrollbar">
                <button 
                  className={`chip ${filter === 'all' ? 'active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  All Vectors
                </button>
                {CATEGORIES.map(cat => (
                  <button 
                    key={cat.id}
                    className={`chip ${filter === cat.id ? 'active' : ''}`}
                    onClick={() => setFilter(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="goal-grid custom-scrollbar">
              {filteredGoals.map((g: any, i: number) => (
                <div key={i} className="goal-card-nested">
                  <div className="goal-card-header">
                    <div className="goal-title-area">
                      <span className="goal-title">{g.title}</span>
                      <span className="goal-cat-tag" style={{ color: g.color || 'var(--primary-glow)' }}>
                        {CATEGORIES.find(c => c.id === g.category)?.label || 'Neural'}
                      </span>
                    </div>
                    <div className="goal-card-actions">
                      <button onClick={() => handleOpenModal(i)}><Edit3 size={14} /></button>
                      <button onClick={() => deleteGoal(i)} className="delete"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  
                  <div className="goal-card-body">
                    <div className="progress-container">
                      <div className="progress-info">
                        <span>Sync Progress</span>
                        <span>{g.progress}%</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div 
                          className="progress-bar-fill" 
                          style={{ width: `${g.progress}%`, background: g.color || 'var(--primary-glow)' }}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="goal-card-footer">
                      <div className="footer-item">
                        <Calendar size={12} />
                        <span>Deadline: {g.deadline || 'Uptime'}</span>
                      </div>
                      <div className={`status-badge ${g.status}`}>
                        {g.status}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <div className="add-goal-placeholder" onClick={() => handleOpenModal()}>
                <Plus size={24} />
                <span>Initialize New Mission Vector</span>
              </div>
            </div>
          </div>

          {/* Right Column: Visualization Overview */}
          <div className="goal-sidebar">
            <div className="radar-viz">
              <div className="sidebar-header">
                <TargetIcon size={16} />
                <h4>Neuro-Structural Balance</h4>
              </div>
              <div className="radar-container">
                <Radar data={radarData} options={radarOptions} />
              </div>
            </div>

            <div className="activity-log">
              <div className="sidebar-header">
                <Activity size={16} />
                <h4>Neural Pulse Log</h4>
              </div>
              <div className="log-entries custom-scrollbar">
                <div className="log-entry">
                  <div className="log-icon green"><ChevronRight size={12} /></div>
                  <div className="log-data">
                    <span className="log-text">Mission "Skill Mastery" updated to 40%.</span>
                    <span className="log-time">2h ago</span>
                  </div>
                </div>
                <div className="log-entry">
                  <div className="log-icon blue"><ChevronRight size={12} /></div>
                  <div className="log-data">
                    <span className="log-text">Neural Link: Project Mars initialized.</span>
                    <span className="log-time">5h ago</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal via Portal */}
      {showModal && createPortal(
        <div className="goal-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="goal-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="header-icon"><TargetIcon size={24} /></div>
              <div className="header-text">
                <h3>{editingGoal ? 'Alter Mission Vector' : 'Create New Vector'}</h3>
                {feedback && (
                  <span className={`feedback-msg ${feedback.type}`}>
                    {feedback.type === 'error' && <TargetIcon size={12} className="error-icon" />}
                    {feedback.message}
                  </span>
                )}
              </div>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Mission Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="Neural link designation..."
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Vector Domain</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group flex-1">
                  <label>Temporal Deadline</label>
                  <input 
                    type="date"
                    required
                    value={formData.deadline}
                    onChange={e => setFormData({...formData, deadline: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Initial Magnitude</label>
                  <input 
                    type="number"
                    required
                    value={formData.currentValue}
                    onChange={e => setFormData({...formData, currentValue: parseInt(e.target.value)})}
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Target Magnitude</label>
                  <input 
                    type="number"
                    required
                    value={formData.targetValue}
                    onChange={e => setFormData({...formData, targetValue: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Mission Parameters</label>
                <textarea 
                  placeholder="Define mission objectives and constraints..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <button type="submit" className="submit-goal-btn" disabled={isSubmitting}>
                <Save size={18} /> {isSubmitting ? 'Syncing...' : 'Establish Vector'}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        .goal-dashboard {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          color: white;
          animation: fadeSlideIn 0.5s ease;
        }

        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Metrics Summary */
        .goal-summary-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .summary-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          padding: 1rem;
          border-radius: 16px;
          display: flex;
          align-items: center;
          gap: 1rem;
          transition: all 0.3s ease;
        }

        .summary-card:hover {
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-2px);
          border-color: rgba(255, 255, 255, 0.1);
        }

        .summary-data { display: flex; flex-direction: column; }
        .summary-label { font-size: 0.65rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px; }
        .summary-value { font-size: 1.2rem; font-weight: 800; font-family: var(--font-heading); }

        .icon-blue { color: #00f2ff; }
        .icon-purple { color: #7000ff; }
        .icon-green { color: #00ff88; }
        .icon-cyan { color: #00f2ff; text-shadow: 0 0 10px rgba(0, 242, 255, 0.3); }

        /* Main Layout */
        .goal-main-layout {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 1.5rem;
          height: 600px;
        }

        /* Explorer (Left) */
        .goal-explorer {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          overflow: hidden;
        }

        .explorer-controls {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .controls-row {
          display: flex;
          gap: 1rem;
        }

        .search-bar {
          flex: 1;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          display: flex;
          align-items: center;
          padding: 0 1rem;
          gap: 0.8rem;
          height: 48px;
        }

        .sort-select {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          display: flex;
          align-items: center;
          padding: 0 1rem;
          gap: 0.8rem;
          height: 48px;
          color: var(--text-secondary);
        }

        .sort-select select {
          background: none;
          border: none;
          color: white;
          font-family: inherit;
          font-size: 0.85rem;
          outline: none;
          cursor: pointer;
        }

        .search-bar input {
          background: none;
          border: none;
          color: white;
          width: 100%;
          font-family: inherit;
          font-size: 0.9rem;
          outline: none;
        }

        .filter-chips {
          display: flex;
          gap: 0.6rem;
          overflow-x: auto;
          padding-bottom: 0.5rem;
        }

        .chip {
          white-space: nowrap;
          padding: 0.5rem 1rem;
          border-radius: 50px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          color: var(--text-secondary);
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .chip:hover { background: rgba(255, 255, 255, 0.08); }
        .chip.active {
          background: var(--premium-gradient);
          border-color: transparent;
          color: white;
          box-shadow: 0 5px 15px rgba(112, 0, 255, 0.3);
        }

        .goal-grid {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
          overflow-y: auto;
          padding-right: 0.5rem;
        }

        .goal-card-nested {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 16px;
          padding: 1.2rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          transition: all 0.3s;
          position: relative;
        }

        .goal-card-nested:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: rgba(255, 255, 255, 0.1);
          transform: translateY(-4px);
        }

        .goal-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .goal-title-area { display: flex; flex-direction: column; }
        .goal-title { font-weight: 700; font-size: 1rem; }
        .goal-cat-tag { font-size: 0.65rem; text-transform: uppercase; font-weight: 800; letter-spacing: 1px; }

        .goal-card-actions {
          display: flex;
          gap: 0.5rem;
          opacity: 0;
          transition: 0.2s;
        }

        .goal-card-nested:hover .goal-card-actions { opacity: 1; }

        .goal-card-actions button {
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
          transition: 0.2s;
        }

        .goal-card-actions button:hover { background: rgba(0, 242, 255, 0.1); color: #00f2ff; }
        .goal-card-actions button.delete:hover { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; }

        .progress-container { display: flex; flex-direction: column; gap: 0.4rem; }
        .progress-info { display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--text-secondary); }
        .progress-bar-bg { height: 6px; background: rgba(255, 255, 255, 0.05); border-radius: 3px; overflow: hidden; }
        .progress-bar-fill { height: 100%; border-radius: 3px; transition: width 1s cubic-bezier(0.175, 0.885, 0.32, 1.275); }

        .goal-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 0.5rem;
        }

        .footer-item { display: flex; align-items: center; gap: 0.4rem; font-size: 0.7rem; color: var(--text-secondary); }

        .status-badge {
          font-size: 0.6rem;
          text-transform: uppercase;
          font-weight: 800;
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
        }

        .status-badge.active { background: rgba(0, 242, 255, 0.1); color: #00f2ff; }
        .status-badge.completed { background: rgba(0, 255, 136, 0.1); color: #00ff88; }

        .add-goal-placeholder {
          border: 1px dashed rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.8rem;
          cursor: pointer;
          color: var(--text-secondary);
          transition: all 0.3s;
          min-height: 140px;
        }

        .add-goal-placeholder:hover {
          border-color: var(--primary-glow);
          background: rgba(0, 242, 255, 0.02);
          color: white;
        }

        /* Sidebar (Right) */
        .goal-sidebar {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          margin-bottom: 1rem;
          color: var(--text-secondary);
        }

        .sidebar-header h4 { font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1.5px; }

        .radar-viz {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 20px;
          padding: 1.2rem;
        }

        .radar-container { height: 200px; position: relative; }

        .activity-log {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 20px;
          padding: 1.2rem;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .log-entries { flex: 1; display: flex; flex-direction: column; gap: 0.8rem; overflow-y: auto; }
        .log-entry { display: flex; gap: 0.8rem; }
        .log-icon {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .log-icon.green { background: rgba(0, 255, 136, 0.1); color: #00ff88; }
        .log-icon.blue { background: rgba(0, 242, 255, 0.1); color: #00f2ff; }

        .log-data { display: flex; flex-direction: column; gap: 0.2rem; }
        .log-text { font-size: 0.8rem; color: white; }
        .log-time { font-size: 0.65rem; color: var(--text-secondary); }

        /* Modal Styles */
        .goal-modal-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(15px);
          display: flex; align-items: center; justify-content: center;
          z-index: 10000;
          animation: modalFade 0.3s ease;
        }

        @keyframes modalFade { from { opacity: 0; } to { opacity: 1; } }

        .goal-modal {
          background: #0a0e14;
          border: 1px solid rgba(255, 255, 255, 0.1);
          width: 90%;
          max-width: 550px;
          padding: 2.5rem;
          border-radius: 28px;
          box-shadow: 0 40px 80px rgba(0,0,0,0.9);
          animation: modalSlide 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        @keyframes modalSlide { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

        .form-row { display: flex; gap: 1rem; }
        .flex-1 { flex: 1; }

        .modal-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.6rem; }
        .form-group label { font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; }
        .feedback-msg { 
          display: flex; 
          align-items: center; 
          gap: 0.6rem;
          font-size: 0.7rem; 
          font-weight: 800; 
          margin-top: 0.5rem;
          width: fit-content;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .feedback-msg.success { color: #00ff88; }
        .feedback-msg.error { 
          color: #ff3366; 
          border: 1px solid rgba(255, 51, 102, 0.4);
          padding: 0.4rem 0.8rem;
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
        .form-group input, .form-group select, .form-group textarea {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1rem;
          color: white;
          outline: none;
          transition: 0.3s;
        }

        .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
          border-color: var(--primary-glow);
          box-shadow: 0 0 15px rgba(0, 242, 255, 0.15);
        }

        .submit-goal-btn {
          margin-top: 1rem;
          padding: 1.2rem;
          background: var(--premium-gradient);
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

        .submit-goal-btn:hover {
          transform: translateY(-3px);
          filter: brightness(1.2);
          box-shadow: 0 15px 30px rgba(112, 0, 255, 0.4);
        }

        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--primary-glow); }

        .neural-loader {
          color: var(--primary-glow);
          font-family: var(--font-heading);
          letter-spacing: 3px;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse { 0% { opacity: 0.5; } 50% { opacity: 1; } 100% { opacity: 0.5; } }
      `}</style>
    </ModuleCard>
  );
};

export default GoalManager;
