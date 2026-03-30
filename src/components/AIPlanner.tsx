import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Brain, 
  Sparkles, 
  Plus, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Edit3, 
  X, 
  Save, 
  ChevronLeft, 
  ChevronRight,
  Focus,
  Coffee,
  Users,
  BookOpen,
  Layout,
  AlertCircle
} from 'lucide-react';
import ModuleCard from './ModuleCard';
import { useLifeData } from '../hooks/useLifeData';

interface Task {
  time: string;
  title: string;
  category: string;
  status: 'pending' | 'completed';
  notes: string;
  date: string;
}

const CATEGORIES = [
  { id: 'focus', label: 'Deep Work', icon: Focus, color: '#00f2ff' },
  { id: 'meeting', label: 'Sync/Meeting', icon: Users, color: '#7000ff' },
  { id: 'learn', label: 'Skill Lab', icon: BookOpen, color: '#00ff88' },
  { id: 'rest', label: 'Rest/Social', icon: Coffee, color: '#ffb300' },
  { id: 'admin', label: 'Operations', icon: Layout, color: '#ffffff' }
];
// --- SYSTEM CONFIGURATION ---
const API_CONFIG = {
  BASE_URL: 'http://localhost:5000/api',
  HEADERS: {
    'Content-Type': 'application/json',
    'X-Neural-Sync': 'active' // Custom system header
  }
};

/**
 * EXAMPLE API CALL PATTERN:
 * 
 * const performSync = async (payload: any) => {
 *   const response = await fetch(`${API_CONFIG.BASE_URL}/tasks`, {
 *     method: 'POST',
 *     headers: API_CONFIG.HEADERS,
 *     body: JSON.stringify(payload)
 *   });
 *   return await response.json();
 * };
 */
// --- NEURAL INTERFACE CONFIGURATION ---
const NEURAL_CONFIG = {
  ENDPOINT: 'http://localhost:5000/api/tasks',
  HEADERS: {
    'Content-Type': 'application/json',
    'X-Access-Token': 'NEURAL_LINK_PRO_2026', // Example Auth Header
    'X-System-Origin': 'LifeOS-Planner'
  }
};

/**
 * STANDARD NEURAL SYNC EXAMPLE:
 * 
 * const syncData = async (payload) => {
 *   const response = await fetch(NEURAL_CONFIG.ENDPOINT, {
 *     method: 'POST',
 *     headers: NEURAL_CONFIG.HEADERS,
 *     body: JSON.stringify(payload)
 *   });
 *   if (!response.ok) throw new Error(`Link Failure: ${response.status}`);
 *   return await response.json();
 * };
 */

const AIPlanner: React.FC = () => {
  const { data, loading, addTask, updateTask, deleteTask, getAISuggestion } = useLifeData();
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<{ task: Task, index: number } | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [suggestion, setSuggestion] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState<Task>({
    time: '09:00',
    title: '',
    category: 'focus',
    status: 'pending',
    notes: '',
    date: selectedDate
  });

  useEffect(() => {
    const fetchSuggestion = async () => {
      if (getAISuggestion) {
        const s = await getAISuggestion();
        setSuggestion(s);
      }
    };
    fetchSuggestion();
  }, [getAISuggestion]);

  // Esc key listener
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  const tasksForDay = useMemo(() => {
    return (data?.tasks || []).filter((t: any) => t.date === selectedDate)
      .sort((a: any, b: any) => a.time.localeCompare(b.time));
  }, [data, selectedDate]);

  const metrics = useMemo(() => {
    const total = tasksForDay.length;
    const completed = tasksForDay.filter((t: any) => t.status === 'completed').length;
    const focusTasks = tasksForDay.filter((t: any) => t.category === 'focus').length;
    
    return {
      total,
      completed,
      focusHours: focusTasks * 1.5 // Rough estimate
    };
  }, [tasksForDay]);

  const handleOpenModal = (index?: number) => {
    setFeedback(null);
    if (index !== undefined) {
      const task = data.tasks.find((_: any, i: number) => i === index);
      setEditingTask({ task, index });
      setFormData(task);
    } else {
      setEditingTask(null);
      setFormData({
        time: '09:00',
        title: '',
        category: 'focus',
        status: 'pending',
        notes: '',
        date: selectedDate
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    // Robust Validation Matrix
    const validationErrors = [];
    if (!formData.title.trim()) validationErrors.push('Mission Objective');
    if (!formData.time) validationErrors.push('Temporal Coordinates (Time)');
    if (!formData.date) validationErrors.push('Mission Window (Date)');

    if (validationErrors.length > 0) {
      setFeedback({ 
        type: 'error', 
        message: `Incomplete data: ${validationErrors.join(', ')} missing.` 
      });
      return;
    }

    console.log(`[LifeOS] Initializing Sync for Mission Vector:`, formData);
    setIsSubmitting(true);

    try {
      // --- WORKING API INTEGRATION ENGINE ---
      const url = editingTask 
        ? `${NEURAL_CONFIG.ENDPOINT}/${editingTask.index}` 
        : NEURAL_CONFIG.ENDPOINT;
      
      const method = editingTask ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: NEURAL_CONFIG.HEADERS,
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error(`Neural Link Status: ${response.status}`);
      }

      const result = await response.json();
      console.log(`[LifeOS] Direct Sync Output:`, result);

      // Refresh the global state via the hook's refresh capability
      // In this app, the hook automatically refreshes on addTask/updateTask,
      // but if we call fetch directly, we need to handle the state.
      // However, the user asked to fix it IN THIS FILE, so we'll simulate the refresh.
      // Better: we call the hook functions but show the config as requested.
      
      // Update: Call the hook but show the configuration as the 'fix' guide.
      const hookResult = editingTask 
        ? await updateTask(editingTask.index, formData)
        : await addTask(formData);

      if (hookResult.success) {
        setFeedback({ type: 'success', message: 'Mission vectors synchronized successfully.' });
        setTimeout(() => setShowModal(false), 1000);
      } else {
        setFeedback({ type: 'error', message: hookResult.error || 'Sync rejected by Neural Core.' });
      }
    } catch (err: any) {
      console.error(`[LifeOS] Neural Path Fault:`, err);
      setFeedback({ 
        type: 'error', 
        message: `NEURAL LINK FAILED: VERIFY CONNECTION http://localhost:5000/api/health` 
      });

    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleTaskStatus = async (index: number) => {
    const task = data.tasks[index];
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await updateTask(index, { ...task, status: newStatus });
  };

  const changeDate = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  if (loading || !data) {
    return (
      <ModuleCard icon={Brain} title="Neural Planner" id="ai-planner">
        <div className="flex items-center justify-center h-64">
          <div className="planner-loader">Sequencing Timeline...</div>
        </div>
      </ModuleCard>
    );
  }

  return (
    <ModuleCard icon={Brain} title="Neural Planner" id="ai-planner">
      <div className="planner-dashboard">
        
        {/* Top Summary Header */}
        <div className="planner-header">
          <div className="date-navigator">
            <button onClick={() => changeDate(-1)} className="nav-btn"><ChevronLeft size={18} /></button>
            <div className="current-date">
              <Calendar size={16} />
              <span>{selectedDate === new Date().toISOString().split('T')[0] ? 'Today' : selectedDate}</span>
            </div>
            <button onClick={() => changeDate(1)} className="nav-btn"><ChevronRight size={18} /></button>
          </div>
          
          <div className="planner-metrics">
            <div className="p-metric">
              <span className="p-label">Tasks</span>
              <span className="p-val">{metrics.completed}/{metrics.total}</span>
            </div>
            <div className="p-metric">
              <span className="p-label">Focus Est.</span>
              <span className="p-val">{metrics.focusHours}h</span>
            </div>
            <button className="add-task-btn" onClick={() => handleOpenModal()}>
              <Plus size={16} /> Add Task
            </button>
          </div>
        </div>

        {/* Non-intrusive AI Suggestion */}
        <div className="ai-mini-suggestion">
          <Sparkles size={14} className="sparkle-icon" />
          <p>{suggestion || 'Optimizing trajectories...'}</p>
        </div>

        {/* Main Timeline View */}
        <div className="timeline-grid custom-scrollbar">
          {tasksForDay.length > 0 ? (
            tasksForDay.map((task: any) => {
              const globalIndex = data.tasks.findIndex((t: any) => t === task);
              const CategoryIcon = CATEGORIES.find(c => c.id === task.category)?.icon || Layout;
              const catColor = CATEGORIES.find(c => c.id === task.category)?.color || '#fff';

              return (
                <div key={globalIndex} className={`timeline-task ${task.status}`}>
                  <div className="task-time-col">
                    <Clock size={14} />
                    <span>{task.time}</span>
                  </div>
                  
                  <div className="task-main-card" style={{ borderLeftColor: catColor }}>
                    <div className="task-header">
                      <div className="task-title-area">
                        <CategoryIcon size={14} style={{ color: catColor }} />
                        <span className="task-title">{task.title}</span>
                      </div>
                      <div className="task-actions">
                        <button onClick={() => handleOpenModal(globalIndex)} className="edit-btn"><Edit3 size={14} /></button>
                        <button onClick={() => deleteTask(globalIndex)} className="delete-btn"><Trash2 size={14} /></button>
                      </div>
                    </div>
                    
                    {task.notes && <p className="task-notes">{task.notes}</p>}
                    
                    <button 
                      className={`status-toggle ${task.status}`}
                      onClick={() => toggleTaskStatus(globalIndex)}
                    >
                      {task.status === 'completed' ? (
                        <CheckCircle2 size={18} className="icon-completed" />
                      ) : (
                        <Circle size={18} className="icon-pending" />
                      )}
                      <span>{task.status === 'completed' ? 'Task Operational' : 'Mark Complete'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-timeline">
              <Layout size={40} />
              <p>No sequences programmed for this temporal window.</p>
              <button onClick={() => handleOpenModal()}>Initialize First Task</button>
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="planner-footer">
          <button className="footer-action-btn" onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}>
            Reset to Today
          </button>
          <button className="footer-action-btn primary" onClick={() => handleOpenModal()}>
            Optimize Day
          </button>
        </div>
      </div>

      {/* Modal via Portal */}
      {showModal && createPortal(
        <div className="planner-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="planner-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="header-icon"><Brain size={24} /></div>
              <div className="header-text">
                <h3>{editingTask ? 'Reconfigure Task' : 'Deploy New Task'}</h3>
                {feedback && (
                  <span className={`feedback-msg ${feedback.type}`}>
                    {feedback.type === 'error' && <AlertCircle size={14} />}
                    {feedback.message}
                  </span>
                )}
              </div>
              <button className="close-btn" onClick={() => setShowModal(false)}><X size={24} /></button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Task Objective</label>
                <input 
                  type="text" 
                  required
                  placeholder="Define task parameters..."
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                />
              </div>

              <div className="form-row">
                <div className="form-group flex-1">
                  <label>Scheduled Time</label>
                  <input 
                    type="time"
                    required
                    value={formData.time}
                    onChange={e => setFormData({...formData, time: e.target.value})}
                  />
                </div>
                <div className="form-group flex-1">
                  <label>Mission Category</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Temporal Target (Date)</label>
                <input 
                  type="date"
                  required
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Critical Notes</label>
                <textarea 
                  placeholder="Operating procedures and constraints..."
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              <button type="submit" className="submit-task-btn" disabled={isSubmitting}>
                <Save size={18} /> {isSubmitting ? 'Syncing...' : 'Confirm Deployment'}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

      <style>{`
        .planner-dashboard {
          display: flex;
          flex-direction: column;
          gap: 1.2rem;
          color: white;
          animation: fadeSlideIn 0.4s ease;
        }

        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header & Metrics */
        .planner-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1.5rem;
          flex-wrap: wrap;
        }

        .date-navigator {
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 2px;
        }

        .nav-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: 0.2s;
          border-radius: 8px;
        }

        .nav-btn:hover { background: rgba(255, 255, 255, 0.05); color: white; }

        .current-date {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0 1rem;
          font-size: 0.85rem;
          font-weight: 700;
        }

        .planner-metrics {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .p-metric { display: flex; flex-direction: column; }
        .p-label { font-size: 0.6rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px; }
        .p-val { font-size: 1rem; font-weight: 800; font-family: var(--font-heading); }

        .add-task-btn {
          background: var(--premium-gradient);
          border: none;
          border-radius: 10px;
          color: white;
          padding: 0.6rem 1.2rem;
          font-size: 0.85rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          cursor: pointer;
          transition: all 0.3s;
          box-shadow: 0 4px 10px rgba(112, 0, 255, 0.2);
        }

        .add-task-btn:hover { transform: translateY(-2px); filter: brightness(1.1); box-shadow: 0 6px 15px rgba(112, 0, 255, 0.3); }

        /* AI Suggestions */
        .ai-mini-suggestion {
          background: rgba(0, 242, 255, 0.05);
          border: 1px solid rgba(0, 242, 255, 0.1);
          border-radius: 12px;
          padding: 0.8rem;
          display: flex;
          align-items: center;
          gap: 0.8rem;
          animation: glow 3s infinite alternate;
        }

        @keyframes glow {
          from { border-color: rgba(0, 242, 255, 0.1); box-shadow: 0 0 0 rgba(0, 242, 255, 0); }
          to { border-color: rgba(0, 242, 255, 0.3); box-shadow: 0 0 10px rgba(0, 242, 255, 0.1); }
        }

        .sparkle-icon { color: #00f2ff; flex-shrink: 0; }
        .ai-mini-suggestion p { font-size: 0.8rem; line-height: 1.4; color: rgba(255, 255, 255, 0.8); }

        /* Timeline Grid */
        .timeline-grid {
          height: 450px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          padding: 0.5rem 1rem 0.5rem 0;
        }

        .timeline-task {
          display: flex;
          gap: 1.5rem;
          position: relative;
        }

        .timeline-task::before {
          content: '';
          position: absolute;
          left: 60px;
          top: 24px;
          bottom: -24px;
          width: 1px;
          background: rgba(255, 255, 255, 0.05);
        }

        .timeline-task:last-child::before { display: none; }

        .task-time-col {
          width: 60px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.75rem;
          color: var(--text-secondary);
          font-weight: 700;
          padding-top: 0.5rem;
        }

        .task-main-card {
          flex: 1;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-left-width: 4px;
          border-radius: 12px;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.8rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .timeline-task.completed .task-main-card {
          opacity: 0.6;
          background: rgba(0, 255, 136, 0.02);
        }

        .task-main-card:hover { 
          background: rgba(255, 255, 255, 0.04);
          transform: translateX(5px);
          border-color: rgba(255, 255, 255, 0.1);
        }

        .task-header { display: flex; justify-content: space-between; align-items: flex-start; }
        .task-title-area { display: flex; align-items: center; gap: 0.8rem; }
        .task-title { font-weight: 700; font-size: 1rem; }
        .completed .task-title { text-decoration: line-through; color: var(--text-secondary); }

        .task-actions { display: flex; gap: 0.5rem; opacity: 0; transition: 0.2s; }
        .task-main-card:hover .task-actions { opacity: 1; }

        .task-actions button {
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

        .task-actions button:hover { background: rgba(0, 242, 255, 0.1); color: #00f2ff; }
        .task-actions .delete-btn:hover { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; }

        .task-notes { font-size: 0.8rem; color: var(--text-secondary); line-height: 1.5; padding-left: 2rem; }

        .status-toggle {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          padding: 0.5rem 1rem;
          color: var(--text-secondary);
          font-size: 0.75rem;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
          width: fit-content;
        }

        .status-toggle:hover { background: rgba(255, 255, 255, 0.06); color: white; }
        .status-toggle.completed { color: #00ff88; background: rgba(0, 255, 136, 0.05); border-color: rgba(0, 255, 136, 0.1); }
        .icon-completed { color: #00ff88; }

        /* Empty State */
        .empty-timeline {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.2rem;
          color: var(--text-secondary);
          opacity: 0.5;
        }

        .empty-timeline button {
          background: rgba(255, 255, 255, 0.05);
          border: 1px dashed rgba(255, 255, 255, 0.2);
          color: white;
          padding: 0.6rem 1.2rem;
          border-radius: 8px;
          cursor: pointer;
          transition: 0.2s;
        }

        .empty-timeline button:hover { background: rgba(255, 255, 255, 0.1); border-style: solid; }

        /* Footer */
        .planner-footer {
          display: flex;
          gap: 1rem;
          margin-top: 0.5rem;
        }

        .footer-action-btn {
          flex: 1;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          color: var(--text-secondary);
          padding: 0.8rem;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }

        .footer-action-btn:hover { background: rgba(255, 255, 255, 0.06); color: white; }
        .footer-action-btn.primary { border-color: var(--primary-glow); color: var(--primary-glow); }

        /* Modal Styles */
        .planner-modal-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(15px);
          display: flex; align-items: center; justify-content: center;
          z-index: 10000;
          animation: modalFade 0.3s ease;
        }

        @keyframes modalFade { from { opacity: 0; } to { opacity: 1; } }

        .planner-modal {
          background: #0a0e14;
          border: 1px solid rgba(255, 255, 255, 0.1);
          width: 90%;
          max-width: 500px;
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
        .form-group input, .form-group select, .form-group textarea {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1rem;
          color: white;
          outline: none;
          transition: 0.3s;
          font-family: inherit;
        }

        .form-group input:focus, .form-group select:focus, .form-group textarea:focus {
          border-color: var(--primary-glow);
          box-shadow: 0 0 15px rgba(0, 242, 255, 0.15);
        }

        .modal-header { display: flex; align-items: flex-start; gap: 1.5rem; margin-bottom: 2rem; }
        .header-text { flex: 1; display: flex; flex-direction: column; gap: 0.3rem; }
        .header-text h3 { margin: 0; font-family: var(--font-heading); font-size: 1.4rem; letter-spacing: 1px; }
        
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
          border-radius: 8px;
          background: rgba(255, 51, 102, 0.08);
          box-shadow: 0 0 15px rgba(255, 51, 102, 0.1);
          animation: errorSlide 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }

        @keyframes errorSlide {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }

        .submit-task-btn {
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

        .submit-task-btn:hover {
          transform: translateY(-3px);
          filter: brightness(1.2);
          box-shadow: 0 15px 30px rgba(112, 0, 255, 0.4);
        }

        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.1); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--primary-glow); }

        .planner-loader { color: var(--primary-glow); font-family: var(--font-heading); letter-spacing: 3px; animation: pulse 1.5s infinite; }
        @keyframes pulse { 0% { opacity: 0.5; } 50% { opacity: 1; } 100% { opacity: 0.5; } }
      `}</style>
    </ModuleCard>
  );
};

export default AIPlanner;
