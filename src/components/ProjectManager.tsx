import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Briefcase, 
  Clock, 
  ChevronRight, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  X, 
  Save, 
  AlertTriangle,
  CheckCircle2,
  Layers,
  Calendar,
  Flag,
  ChevronDown,
  ChevronUp,
  Info
} from 'lucide-react';
import ModuleCard from './ModuleCard';
import { useLifeData } from '../hooks/useLifeData';

interface Project {
  name: string;
  description: string;
  status: 'active' | 'completed' | 'overdue' | 'on-hold';
  priority: 'low' | 'medium' | 'high' | 'critical';
  deadline: string;
  progress: number;
  notes: string;
}

const ProjectManager: React.FC = () => {
    const { data, loading, addProject, updateProject, deleteProject } = useLifeData();
    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState<{ project: Project, index: number } | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    // Form State
    const [formData, setFormData] = useState<Project>({
        name: '',
        description: '',
        status: 'active',
        priority: 'medium',
        deadline: new Date().toISOString().split('T')[0],
        progress: 0,
        notes: ''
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
        if (!data?.projects) return { total: 0, active: 0, completed: 0, overdue: 0 };
        const projects = data.projects;
        return {
            total: projects.length,
            active: projects.filter((p: any) => p.status === 'active').length,
            completed: projects.filter((p: any) => p.status === 'completed').length,
            overdue: projects.filter((p: any) => p.status === 'overdue').length
        };
    }, [data]);

    const filteredProjects = useMemo(() => {
        let projects = data?.projects || [];
        if (statusFilter !== 'all') projects = projects.filter((p: any) => p.status === statusFilter);
        if (priorityFilter !== 'all') projects = projects.filter((p: any) => p.priority === priorityFilter);
        if (searchQuery) {
            projects = projects.filter((p: any) => 
                p.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                p.description?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        return projects;
    }, [data, statusFilter, priorityFilter, searchQuery]);

    const handleOpenModal = (index?: number) => {
        setFeedback(null);
        if (index !== undefined) {
            const project = data.projects[index];
            setEditingProject({ project, index });
            setFormData(project);
        } else {
            setEditingProject(null);
            setFormData({
                name: '',
                description: '',
                status: 'active',
                priority: 'medium',
                deadline: new Date().toISOString().split('T')[0],
                progress: 0,
                notes: ''
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFeedback(null);
        if (!formData.name.trim()) {
            setFeedback({ type: 'error', message: 'Project Title is required.' });
            return;
        }

        setIsSubmitting(true);
        try {
            const result = editingProject 
                ? await updateProject(editingProject.index, formData)
                : await addProject(formData);
            
            if (result.success) {
                setFeedback({ type: 'success', message: 'Project Nexus synchronized.' });
                setTimeout(() => setShowModal(false), 800);
            } else {
                setFeedback({ type: 'error', message: result.error || 'Sync failure.' });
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

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'critical': return '#ff4d4d';
            case 'high': return '#ffaa00';
            case 'medium': return 'var(--primary-glow)';
            default: return '#00ff88';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return <CheckCircle2 size={14} style={{ color: '#00ff88' }} />;
            case 'overdue': return <AlertTriangle size={14} style={{ color: '#ff4d4d' }} />;
            case 'on-hold': return <Clock size={14} style={{ color: '#ffaa00' }} />;
            default: return <Briefcase size={14} style={{ color: 'var(--primary-glow)' }} />;
        }
    };

    if (loading || !data) {
        return (
            <ModuleCard icon={Briefcase} title="Project Nexus" id="project-manager">
                <div className="system-loader">Syncing Nexus Parameters...</div>
            </ModuleCard>
        );
    }

    return (
        <ModuleCard icon={Briefcase} title="Project Nexus" id="project-manager">
            <div className="nexus-dashboard">
                
                {/* Metrics Summary */}
                <div className="nexus-summary">
                    <div className="metric-pod">
                        <span className="m-label">Total Missions</span>
                        <span className="m-value">{stats.total}</span>
                    </div>
                    <div className="metric-pod active">
                        <span className="m-label">In Progress</span>
                        <span className="m-value">{stats.active}</span>
                    </div>
                    <div className="metric-pod completed">
                        <span className="m-label">Successful</span>
                        <span className="m-value">{stats.completed}</span>
                    </div>
                    <div className="metric-pod alert">
                        <span className="m-label">Out of Sync</span>
                        <span className="m-value">{stats.overdue}</span>
                    </div>
                </div>

                {/* Search & Filter Header */}
                <div className="nexus-controls">
                    <div className="search-bar">
                        <Search size={16} />
                        <input 
                            type="text" 
                            placeholder="Search Nexus Database..." 
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="filter-group">
                        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="overdue">Overdue</option>
                            <option value="on-hold">On Hold</option>
                        </select>
                        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
                            <option value="all">All Priority</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="critical">Critical</option>
                        </select>
                        <button className="initiate-btn" onClick={() => handleOpenModal()}>
                            <Plus size={16} /> INITIATE
                        </button>
                    </div>
                </div>

                {/* Project Matrix */}
                <div className="project-matrix custom-scrollbar">
                    {filteredProjects.length === 0 ? (
                        <div className="empty-nexus">
                            <Layers size={48} className="empty-icon" />
                            <p>No mission files found in current parameters.</p>
                        </div>
                    ) : (
                        filteredProjects.map((p: any) => {
                            const globalIndex = data.projects.findIndex((proj: any) => proj === p);
                            const isExpanded = expandedId === globalIndex;
                            
                            return (
                                <div key={globalIndex} className={`project-card ${isExpanded ? 'expanded' : ''}`}>
                                    <div className="card-primary">
                                        <div className="p-header">
                                            <div className="p-title-area">
                                                {getStatusIcon(p.status)}
                                                <h4 className="p-name">{p.name}</h4>
                                                <span 
                                                    className="priority-pill" 
                                                    style={{ background: `${getPriorityColor(p.priority)}22`, color: getPriorityColor(p.priority) }}
                                                >
                                                    <Flag size={10} /> {p.priority}
                                                </span>
                                            </div>
                                            <div className="p-actions">
                                                <button onClick={() => handleOpenModal(globalIndex)}><Edit3 size={14} /></button>
                                                <button onClick={() => deleteProject(globalIndex)} className="del"><Trash2 size={14} /></button>
                                            </div>
                                        </div>

                                        <p className="p-desc">{p.description}</p>

                                        <div className="p-progress-area">
                                            <div className="p-labels">
                                                <span className="p-status-text">{p.status}</span>
                                                <span className="p-percent">{p.progress}%</span>
                                            </div>
                                            <div className="p-bar-chassis">
                                                <div 
                                                    className="p-bar-beam" 
                                                    style={{ 
                                                        width: `${p.progress}%`,
                                                        backgroundColor: getPriorityColor(p.priority)
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        <div className="p-footer">
                                            <div className="p-meta">
                                                <Calendar size={12} />
                                                <span>{p.deadline}</span>
                                            </div>
                                            <button className="expand-btn" onClick={() => setExpandedId(isExpanded ? null : globalIndex)}>
                                                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                            </button>
                                        </div>
                                    </div>

                                    {isExpanded && (
                                        <div className="card-extra">
                                            <div className="notes-section">
                                                <div className="section-label">Operational Notes</div>
                                                <p>{p.notes || 'No extra data documented for this mission.'}</p>
                                            </div>
                                            <div className="milestone-preview">
                                                <div className="section-label">Trajectory Overview</div>
                                                <div className="mini-milestones">
                                                    <div className="m-point done"><CheckCircle2 size={12} /><span>Initialization</span></div>
                                                    <div className="m-point done"><CheckCircle2 size={12} /><span>Resource Allocation</span></div>
                                                    <div className="m-point"><Clock size={12} /><span>Deployment phase</span></div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Portal Modal */}
            {showModal && createPortal(
                <div className="nexus-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="nexus-modal" onClick={e => e.stopPropagation()}>
                        <div className="n-modal-header">
                            <Layers size={24} className="h-icon" />
                            <div className="h-text">
                                <h3>{editingProject ? 'Reconfigure Mission' : 'Initiate Project'}</h3>
                                {feedback && (
                                    <span className={`feedback-msg ${feedback.type}`}>
                                        {feedback.type === 'error' && <Layers size={12} className="error-icon" />}
                                        {feedback.message}
                                    </span>
                                )}
                            </div>
                            <button className="n-close" onClick={() => setShowModal(false)}><X size={24} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="nexus-form">
                            <div className="n-form-group">
                                <label>Mission Identifier</label>
                                <input 
                                    type="text" 
                                    required 
                                    placeholder="Enter project name..."
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                />
                            </div>

                            <div className="n-form-group">
                                <label>Briefing Description</label>
                                <textarea 
                                    rows={2}
                                    placeholder="High-level mission objective..."
                                    value={formData.description}
                                    onChange={e => setFormData({...formData, description: e.target.value})}
                                />
                            </div>

                            <div className="n-form-row">
                                <div className="n-form-group flex-1">
                                    <label>Current Status</label>
                                    <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})}>
                                        <option value="active">Active</option>
                                        <option value="completed">Completed</option>
                                        <option value="overdue">Overdue</option>
                                        <option value="on-hold">On Hold</option>
                                    </select>
                                </div>
                                <div className="n-form-group flex-1">
                                    <label>Priority Magnitude</label>
                                    <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value as any})}>
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                        <option value="critical">Critical</option>
                                    </select>
                                </div>
                            </div>

                            <div className="n-form-row">
                                <div className="n-form-group flex-1">
                                    <label>Mission Window (Deadline)</label>
                                    <input 
                                        type="date" 
                                        value={formData.deadline}
                                        onChange={e => setFormData({...formData, deadline: e.target.value})}
                                    />
                                </div>
                                <div className="n-form-group flex-1">
                                    <div className="label-with-val">
                                        <label>Progress</label>
                                        <span>{formData.progress}%</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="100" 
                                        value={formData.progress}
                                        onChange={e => setFormData({...formData, progress: parseInt(e.target.value)})}
                                    />
                                </div>
                            </div>

                            <div className="n-form-group">
                                <label>Detailed Operational Notes</label>
                                <textarea 
                                    rows={3}
                                    placeholder="Technological requirements, blockers, resources..."
                                    value={formData.notes}
                                    onChange={e => setFormData({...formData, notes: e.target.value})}
                                />
                            </div>

                            <button type="submit" className="n-submit-btn" disabled={isSubmitting}>
                                <Save size={18} /> {isSubmitting ? 'Syncing...' : 'Commit Mission Parameters'}
                            </button>
                        </form>
                    </div>
                </div>,
                document.body
            )}

            <style>{`
                .nexus-dashboard { display: flex; flex-direction: column; gap: 1.5rem; color: white; }

                /* Metrics */
                .nexus-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; }
                .metric-pod { 
                    background: rgba(255, 255, 255, 0.02); 
                    border: 1px solid rgba(255, 255, 255, 0.05); 
                    border-radius: 16px; padding: 1rem;
                    display: flex; flex-direction: column; gap: 0.3rem;
                }
                .metric-pod.active { border-color: var(--primary-glow); background: rgba(0, 242, 255, 0.05); }
                .metric-pod.completed { border-color: #00ff88; background: rgba(0, 255, 136, 0.05); }
                .metric-pod.alert { border-color: #ff4d4d; background: rgba(255, 77, 77, 0.05); }
                .m-label { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 1px; color: var(--text-secondary); }
                .m-value { font-size: 1.5rem; font-weight: 800; }

                /* Controls */
                .nexus-controls { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
                .search-bar { 
                    flex: 1; min-width: 250px; background: rgba(255, 255, 255, 0.03); 
                    border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 12px;
                    display: flex; align-items: center; padding: 0.7rem 1rem; gap: 0.8rem;
                }
                .search-bar input { background: none; border: none; color: white; flex: 1; outline: none; font-size: 0.9rem; }
                .filter-group { display: flex; gap: 0.8rem; }
                .filter-group select { 
                    background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1); 
                    border-radius: 12px; padding: 0.5rem 1rem; color: white; outline: none; font-size: 0.85rem;
                }
                .initiate-btn {
                    background: var(--premium-gradient); border: none; color: white;
                    padding: 0 1.5rem; border-radius: 12px; font-weight: 800; font-size: 0.8rem;
                    display: flex; align-items: center; gap: 0.6rem; cursor: pointer; transition: 0.3s;
                    box-shadow: 0 4px 15px rgba(124, 58, 237, 0.3);
                }
                .initiate-btn:hover { transform: translateY(-2px); filter: brightness(1.2); }

                /* Project Matrix */
                .project-matrix { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem; max-height: 600px; overflow-y: auto; padding-right: 0.5rem; }
                .empty-nexus { grid-column: 1 / -1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem; opacity: 0.4; text-align: center; }
                .empty-icon { margin-bottom: 1rem; }

                .project-card { 
                    background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.05); 
                    border-radius: 20px; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative; overflow: hidden;
                }
                .project-card:hover { background: rgba(255, 255, 255, 0.04); border-color: rgba(255, 255, 255, 0.1); transform: translateY(-4px); }
                .project-card.expanded { grid-column: 1 / -1; }

                .card-primary { padding: 1.5rem; }
                .p-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
                .p-title-area { display: flex; align-items: center; gap: 0.8rem; flex-wrap: wrap; }
                .p-name { margin: 0; font-size: 1.1rem; font-weight: 800; font-family: var(--font-heading); letter-spacing: 0.5px; }
                .priority-pill { font-size: 0.6rem; padding: 3px 8px; border-radius: 20px; font-weight: 800; text-transform: uppercase; display: flex; align-items: center; gap: 4px; }
                .p-actions { display: flex; gap: 0.4rem; opacity: 0; transition: 0.2s; }
                .project-card:hover .p-actions { opacity: 1; }
                .p-actions button { background: rgba(0,0,0,0.3); border: none; color: white; width: 28px; height: 28px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
                .p-actions button.del:hover { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; }

                .p-desc { font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 1.5rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
                .expanded .p-desc { -webkit-line-clamp: none; }

                .p-progress-area { display: flex; flex-direction: column; gap: 0.6rem; margin-bottom: 1rem; }
                .p-labels { display: flex; justify-content: space-between; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; }
                .p-status-text { color: var(--text-secondary); }
                .p-bar-chassis { height: 6px; background: rgba(255, 255, 255, 0.05); border-radius: 3px; overflow: hidden; }
                .p-bar-beam { height: 100%; border-radius: 3px; transition: width 1s ease; }

                .p-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.03); }
                .p-meta { display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; color: var(--text-secondary); }
                .expand-btn { background: none; border: none; color: var(--text-secondary); cursor: pointer; }

                .card-extra { padding: 1.5rem; background: rgba(0, 0, 0, 0.2); border-top: 1px solid rgba(255, 255, 255, 0.05); display: flex; gap: 2rem; }
                .section-label { font-size: 0.6rem; text-transform: uppercase; letter-spacing: 1px; color: var(--primary-glow); font-weight: 800; margin-bottom: 0.8rem; }
                .notes-section { flex: 2; }
                .notes-section p { font-size: 0.85rem; color: var(--text-secondary); line-height: 1.6; margin: 0; }
                .milestone-preview { flex: 1; }
                .mini-milestones { display: flex; flex-direction: column; gap: 0.6rem; }
                .m-point { display: flex; align-items: center; gap: 0.8rem; font-size: 0.8rem; color: var(--text-secondary); }
                .m-point.done { color: #00ff88; }
                .m-point span { white-space: nowrap; }

                /* Modal */
                .nexus-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; z-index: 10000; }
                .nexus-modal { background: #0d1117; border: 1px solid rgba(255,255,255,0.1); width: 90%; max-width: 600px; padding: 2.5rem; border-radius: 24px; box-shadow: 0 40px 100px rgba(0,0,0,0.6); }
                .n-modal-header { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem; }
                .h-icon { color: var(--primary-glow); }
                .h-text { flex: 1; }
                .h-text h3 { margin: 0; font-family: var(--font-heading); font-size: 1.4rem; }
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

                .error-icon { animation: rotateNexus 3s linear infinite; }
                @keyframes rotateNexus { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .n-close { background: none; border: none; color: var(--text-secondary); cursor: pointer; }

                .nexus-form { display: flex; flex-direction: column; gap: 1.5rem; }
                .n-form-group { display: flex; flex-direction: column; gap: 0.6rem; }
                .n-form-group label { font-size: 0.7rem; color: var(--text-secondary); text-transform: uppercase; font-weight: 800; letter-spacing: 1px; }
                .n-form-group input, .n-form-group select, .n-form-group textarea {
                    background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 10px; padding: 0.8rem; color: white; outline: none; transition: 0.2s;
                }
                .n-form-group input:focus, .n-form-group select:focus, .n-form-group textarea:focus { border-color: var(--primary-glow); }
                .n-form-row { display: flex; gap: 1.5rem; }
                .flex-1 { flex: 1; }
                .label-with-val { display: flex; justify-content: space-between; align-items: center; }
                .label-with-val span { font-weight: 800; color: var(--primary-glow); }

                .n-submit-btn {
                    margin-top: 1rem; background: var(--premium-gradient); border: none; border-radius: 12px;
                    color: white; padding: 1.2rem; font-weight: 800; text-transform: uppercase;
                    cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 1rem;
                    transition: 0.3s;
                }
                .n-submit-btn:hover { transform: translateY(-3px); box-shadow: 0 10px 30px rgba(124, 58, 237, 0.3); }

                .system-loader { text-align: center; padding: 4rem; color: var(--primary-glow); font-weight: 800; }
            `}</style>
        </ModuleCard>
    );
};

export default ProjectManager;
