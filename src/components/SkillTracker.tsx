import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Zap, 
  Plus, 
  Award, 
  TrendingUp, 
  Shield, 
  Trash2, 
  Edit3, 
  X, 
  Save, 
  Filter, 
  Search,
  MoreVertical,
  ChevronRight,
  Code,
  Globe,
  Database,
  Cpu,
  Layout,
  BookOpen
} from 'lucide-react';
import ModuleCard from './ModuleCard';
import { useLifeData } from '../hooks/useLifeData';

interface Skill {
  name: string;
  category: string;
  level: string;
  progress: number;
  targetLevel: string;
  notes: string;
  icon: string;
}

const CATEGORIES = ['Tech', 'Science', 'Design', 'Business', 'Personal', 'Other'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Master', 'Legend'];

const getLevelFromProgress = (progress: number) => {
  if (progress < 30) return 'Beginner';
  if (progress < 60) return 'Intermediate';
  if (progress < 85) return 'Advanced';
  if (progress < 95) return 'Master';
  return 'Legend';
};

const SkillTracker: React.FC = () => {
  const { data, loading, addSkill, updateSkill, deleteSkill } = useLifeData();
  const [showModal, setShowModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState<{ skill: Skill, index: number } | null>(null);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState<Skill>({
    name: '',
    category: 'Tech',
    level: 'Beginner',
    progress: 0,
    targetLevel: 'Advanced',
    notes: '',
    icon: '🧠'
  });

  // Esc key listener
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const stats = useMemo(() => {
    if (!data?.skills) return { total: 0, avg: 0, top: 'N/A' };
    const skills = data.skills;
    const avg = Math.round(skills.reduce((acc: number, s: any) => acc + s.progress, 0) / (skills.length || 1));
    const top = [...skills].sort((a: any, b: any) => b.progress - a.progress)[0]?.name || 'N/A';
    return { total: skills.length, avg, top };
  }, [data]);

  const filteredSkills = useMemo(() => {
    let skills = data?.skills || [];
    if (filter !== 'all') {
      skills = skills.filter((s: any) => s.category === filter);
    }
    if (searchQuery) {
      skills = skills.filter((s: any) => s.name?.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    return skills;
  }, [data, filter, searchQuery]);

  const handleOpenModal = (index?: number) => {
    setFeedback(null);
    if (index !== undefined) {
      const skill = data.skills[index];
      setEditingSkill({ skill, index });
      setFormData(skill);
    } else {
      setEditingSkill(null);
      setFormData({
        name: '',
        category: 'Tech',
        level: 'Beginner',
        progress: 0,
        targetLevel: 'Advanced',
        notes: '',
        icon: '🧠'
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    // Robust Validation Matrix
    const validationErrors = [];
    if (!formData.name.trim()) validationErrors.push('Skill Designator');
    if (!formData.category) validationErrors.push('Domain Category');
    if (formData.progress === undefined || formData.progress === null) validationErrors.push('Sync Magnitude (Progress)');

    if (validationErrors.length > 0) {
      setFeedback({ 
        type: 'error', 
        message: `Incomplete data: ${validationErrors.join(', ')} missing.` 
      });
      return;
    }

    console.log(`[LifeOS] Initializing Sync for Neural Skill:`, formData);
    setIsSubmitting(true);

    try {
      // Dynamic realignment calculation
      const level = getLevelFromProgress(formData.progress);
      const payload = { 
        ...formData, 
        level,
        progress: Number(formData.progress) // Ensure numeric type
      };
      
      console.log(`[LifeOS] Payload for Backend:`, payload);

      const result = editingSkill 
        ? await updateSkill(editingSkill.index, payload)
        : await addSkill(payload);
      
      console.log(`[LifeOS] Sync Output:`, result);

      if (result.success) {
        setFeedback({ type: 'success', message: 'Neural matrix synchronized successfully.' });
        setTimeout(() => setShowModal(false), 1000);
      } else {
        setFeedback({ type: 'error', message: result.error || 'Sync rejected by Neural Core.' });
      }
    } catch (err: any) {
      console.error(`[LifeOS] Neural Path Fault:`, err);
      setFeedback({ 
        type: 'error', 
        message: 'NEURAL LINK FAILED: VERIFY CONNECTION http://localhost:5000/api/health' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !data) {
    return (
      <ModuleCard icon={Zap} title="Skill Matrix" id="skill-tracker">
        <div className="system-loader">Syncing Skills...</div>
      </ModuleCard>
    );
  }

  return (
    <ModuleCard icon={Zap} title="Skill Matrix" id="skill-tracker">
      <div className="skill-tracker-dashboard">
        
        {/* Top Intelligence Summary */}
        <div className="matrix-summary">
          <div className="stat-pod main">
            <Shield className="stat-icon pulse" />
            <div className="stat-content">
              <span className="stat-label">System Mastery</span>
              <span className="stat-value">{stats.avg}%</span>
            </div>
          </div>
          <div className="stat-pod">
            <div className="stat-content">
              <span className="stat-label">Neural Skills</span>
              <span className="stat-value">{stats.total}</span>
            </div>
          </div>
          <div className="stat-pod">
            <div className="stat-content">
              <span className="stat-label">Prime Directive</span>
              <span className="stat-value truncate">{stats.top}</span>
            </div>
          </div>
          <button className="initialize-btn" onClick={() => handleOpenModal()}>
            <Plus size={16} /> Init Skill
          </button>
        </div>

        {/* Search & Filter Matrix */}
        <div className="matrix-controls">
          <div className="search-matrix">
            <Search size={16} />
            <input 
              type="text" 
              placeholder="Query skill database..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="filter-scroll custom-scrollbar">
            <button 
              className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >All</button>
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                className={`filter-tab ${filter === cat ? 'active' : ''}`}
                onClick={() => setFilter(cat)}
              >{cat}</button>
            ))}
          </div>
        </div>

        {/* Skill Grid Matrix */}
        <div className="matrix-grid custom-scrollbar">
          {filteredSkills.map((skill: any) => {
            const globalIndex = data.skills.findIndex((s: any) => s === skill);
            return (
              <div key={globalIndex} className="skill-pod-card">
                <div className="card-top">
                  <span className="skill-icon-hex">{skill.icon || '🧠'}</span>
                  <div className="card-identity">
                    <h4 className="skill-title">{skill.name}</h4>
                    <span className="skill-cat-tag">{skill.category}</span>
                  </div>
                  <div className="card-actions">
                    <button onClick={() => handleOpenModal(globalIndex)}><Edit3 size={14} /></button>
                    <button onClick={() => deleteSkill(globalIndex)} className="del"><Trash2 size={14} /></button>
                  </div>
                </div>

                <div className="mastery-matrix">
                  <div className="mastery-header">
                    <span className="mastery-level">{skill.level}</span>
                    <span className="mastery-percent">{skill.progress}%</span>
                  </div>
                  <div className="progress-chassis">
                    <div 
                      className="progress-beam" 
                      style={{ 
                        width: `${skill.progress}%`,
                        backgroundColor: skill.progress > 80 ? '#00ff88' : skill.progress > 40 ? '#00f2ff' : '#7000ff'
                      }}
                    />
                  </div>
                </div>

                <div className="card-footer">
                  <span className="target-directive">Target: {skill.targetLevel}</span>
                  <ChevronRight size={14} className="footer-arrow" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Activity Log Overlay */}
        <div className="activity-overlay">
          <TrendingUp size={14} />
          <span>Last Intelligence Calibration: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      {/* Portal Modal */}
      {showModal && createPortal(
        <div className="skill-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="skill-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <Zap size={24} className="header-zap" />
              <div className="header-text">
                <h3>{editingSkill ? 'Calibrate Skill' : 'Initialize Skill'}</h3>
                {feedback && (
                  <span className={`feedback-msg ${feedback.type}`}>
                    {feedback.type === 'error' && <Zap size={12} className="error-icon" />}
                    {feedback.message}
                  </span>
                )}
              </div>
              <button className="close-x" onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>

            <form onSubmit={handleSubmit} className="skill-form">
              <div className="form-row">
                <div className="form-group flex-2">
                  <label>Skill Designator</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Enter skill identifier..."
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Icon Hex</label>
                  <input 
                    type="text"
                    value={formData.icon}
                    onChange={e => setFormData({...formData, icon: e.target.value})}
                    placeholder="🧠"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Domain Category</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="form-group flex-1">
                  <label>Target Mastery</label>
                  <select 
                    value={formData.targetLevel}
                    onChange={e => setFormData({...formData, targetLevel: e.target.value})}
                  >
                    {LEVELS.slice(1).map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label>Current Sync Magnitude</label>
                  <span className="range-val">{formData.progress}%</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={e => setFormData({...formData, progress: parseInt(e.target.value)})}
                  className="matrix-range"
                />
                <div className="level-preview">
                  Dynamic Realignment: <strong>{getLevelFromProgress(formData.progress)}</strong>
                </div>
              </div>

              <div className="form-group">
                <label>Operational Notes</label>
                <textarea 
                  rows={3}
                  placeholder="Encryption details, resources, and trajectory notes..."
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              <button type="submit" className="sync-btn" disabled={isSubmitting}>
                <Save size={18} /> {isSubmitting ? 'Syncing Matrix...' : 'Commit Configuration'}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        .skill-tracker-dashboard {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          color: white;
          animation: matrixReveal 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes matrixReveal {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Summary Stats */
        .matrix-summary {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1.2fr auto;
          gap: 1rem;
          align-items: center;
        }

        .stat-pod {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 16px;
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .stat-pod.main {
          background: rgba(112, 0, 255, 0.05);
          border-color: rgba(112, 0, 255, 0.1);
        }

        .stat-icon { color: var(--primary-glow); }
        .stat-label { font-size: 0.65rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px; }
        .stat-value { font-size: 1.2rem; font-weight: 800; display: block; }
        .truncate { max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

        .initialize-btn {
          background: var(--premium-gradient);
          border: none;
          color: white;
          padding: 0.8rem 1.5rem;
          border-radius: 12px;
          font-weight: 700;
          font-size: 0.85rem;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          cursor: pointer;
          transition: 0.3s;
          box-shadow: 0 4px 15px rgba(112, 0, 255, 0.3);
        }

        .initialize-btn:hover { transform: translateY(-3px); filter: brightness(1.2); }

        /* Controls */
        .matrix-controls {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .search-matrix {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          display: flex;
          align-items: center;
          padding: 0 1.2rem;
          gap: 0.8rem;
          height: 48px;
        }

        .search-matrix input {
          background: none;
          border: none;
          color: white;
          flex: 1;
          font-size: 0.9rem;
          outline: none;
        }

        .filter-scroll {
          display: flex;
          gap: 0.8rem;
          overflow-x: auto;
          padding-bottom: 0.5rem;
        }

        .filter-tab {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          color: var(--text-secondary);
          padding: 0.5rem 1.2rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: 0.2s;
        }

        .filter-tab:hover { background: rgba(255, 255, 255, 0.06); color: white; }
        .filter-tab.active { background: white; color: black; border-color: white; }

        /* Grid Matrix */
        .matrix-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
          max-height: 500px;
          overflow-y: auto;
          padding-right: 0.5rem;
        }

        .skill-pod-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 20px;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.2rem;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .skill-pod-card:hover {
          background: rgba(255, 255, 255, 0.04);
          transform: translateY(-5px);
          border-color: rgba(255, 255, 255, 0.1);
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }

        .skill-pod-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
        }

        .card-top { display: flex; align-items: center; gap: 1rem; }
        .skill-icon-hex {
          width: 44px; height: 44px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.5rem;
        }

        .card-identity { flex: 1; }
        .skill-title { font-size: 1rem; font-weight: 700; margin: 0; }
        .skill-cat-tag { font-size: 0.65rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px; }

        .card-actions { display: flex; gap: 0.4rem; opacity: 0; transition: 0.2s; }
        .skill-pod-card:hover .card-actions { opacity: 1; }
        .card-actions button {
          background: rgba(255, 255, 255, 0.05);
          border: none; color: white; width: 28px; height: 28px;
          border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center;
        }
        .card-actions button.del:hover { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; }

        .mastery-matrix { display: flex; flex-direction: column; gap: 0.6rem; }
        .mastery-header { display: flex; justify-content: space-between; font-size: 0.75rem; font-weight: 700; }
        .mastery-level { color: var(--text-secondary); }
        .mastery-percent { color: white; }

        .progress-chassis { height: 6px; background: rgba(255, 255, 255, 0.05); border-radius: 10px; overflow: hidden; }
        .progress-beam { height: 100%; border-radius: 10px; transition: width 1s ease; box-shadow: 0 0 10px rgba(0,0,0,0.2); }

        .card-footer {
          display: flex; justify-content: space-between; align-items: center;
          font-size: 0.7rem; color: var(--text-secondary);
          padding-top: 0.5rem; border-top: 1px solid rgba(255, 255, 255, 0.03);
        }

        .activity-overlay {
          display: flex; align-items: center; gap: 0.6rem;
          font-size: 0.7rem; color: var(--text-secondary);
          background: rgba(0, 0, 0, 0.2); padding: 0.8rem; border-radius: 10px;
        }

        /* Modal Styles */
        .skill-modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.8);
          backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center;
          z-index: 10000;
        }

        .skill-modal {
          background: #0d1117; border: 1px solid rgba(255,255,255,0.1);
          width: 90%; max-width: 550px; padding: 2.5rem; border-radius: 24px;
          box-shadow: 0 40px 100px rgba(0,0,0,0.6);
        }

        .modal-header { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem; }
        .header-zap { color: var(--primary-glow); }
        .header-text { flex: 1; }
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

        .error-icon { animation: rotateZap 2s linear infinite; }
        @keyframes rotateZap { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        .close-x { background: none; border: none; color: var(--text-secondary); cursor: pointer; transition: 0.2s; }
        .close-x:hover { color: white; }

        .skill-form { display: flex; flex-direction: column; gap: 1.5rem; }
        .form-row { display: flex; gap: 1rem; }
        .flex-1 { flex: 1; }
        .flex-2 { flex: 2; }

        .form-group { display: flex; flex-direction: column; gap: 0.6rem; }
        .form-group label { font-size: 0.7rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px; font-weight: 700; }
        .form-group input, .form-group select, .form-group textarea {
          background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px; padding: 0.8rem; color: white; outline: none; transition: 0.2s;
        }
        .form-group input:focus { border-color: var(--primary-glow); }

        .label-row { display: flex; justify-content: space-between; align-items: center; }
        .range-val { font-family: var(--font-heading); font-weight: 800; color: var(--primary-glow); }
        
        .matrix-range { 
          -webkit-appearance: none; width: 100%; height: 4px; background: rgba(255,255,255,0.1);
          border-radius: 2px; outline: none; margin: 10px 0;
        }

        .matrix-range::-webkit-slider-thumb {
          -webkit-appearance: none; width: 20px; height: 20px;
          background: white; border: 3px solid var(--primary-glow);
          border-radius: 50%; cursor: pointer; box-shadow: 0 0 10px rgba(112, 0, 255, 0.4);
        }

        .level-preview { font-size: 0.75rem; text-align: center; color: var(--text-secondary); background: rgba(255,255,255,0.02); padding: 0.5rem; border-radius: 8px; }

        .sync-btn {
          margin-top: 1rem; background: var(--premium-gradient); border: none; border-radius: 12px;
          color: white; padding: 1rem; font-weight: 800; text-transform: uppercase;
          letter-spacing: 2px; display: flex; align-items: center; justify-content: center; gap: 0.8rem;
          cursor: pointer; transition: 0.3s;
        }
        .sync-btn:hover { transform: translateY(-3px); box-shadow: 0 10px 30px rgba(112, 0, 255, 0.4); }

        .system-loader { color: var(--primary-glow); font-weight: 800; text-align: center; padding: 3rem; }
      `}</style>
    </ModuleCard>
  );
};

export default SkillTracker;
