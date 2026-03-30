import React, { useMemo } from 'react';
import { 
  Target, Brain, RefreshCw, Database, 
  FolderKanban, Activity, Cpu, Lock,
  Plus, ArrowUpRight, TrendingUp, Clock,
  Calendar, Zap, CheckCircle2, ChevronRight
} from 'lucide-react';
import { useLifeData } from '../hooks/useLifeData';

const DashboardOverview: React.FC<{ onViewChange: (view: string) => void }> = ({ onViewChange }) => {
  const { data, loading } = useLifeData();
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const timeStr = today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = today.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  const stats = useMemo(() => {
    if (!data) return { goals: 0, tasks: 0, habits: 0, balance: 0, health: 0 };
    
    return {
      goals: data.goals?.filter((g: any) => g.status === 'active').length || 0,
      tasks: data.tasks?.filter((t: any) => t.date === todayStr && t.status !== 'completed').length || 0,
      habits: data.habits?.filter((h: any) => h.completedDates?.includes(todayStr)).length || 0,
      balance: data.finances?.balance || 0,
      health: data.healthLogs?.[0]?.heartRate || 72 // Example "score" or metric
    };
  }, [data, todayStr]);

  if (loading || !data) {
    return (
      <div className="dashboard-loading-v2">
        <div className="sys-loader-beam"></div>
        <p>Synchronizing Global Matrix...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-v2-container">
      {/* 1. Top Header */}
      <header className="dash-v2-header">
        <div className="header-left">
          <h1 className="dash-v2-title">Network <span>Overview</span></h1>
          <div className="dash-v2-meta">
            <span className="meta-item"><Calendar size={14} /> {dateStr}</span>
            <span className="meta-item"><Clock size={14} /> {timeStr}</span>
            <span className="status-indicator-v2"><span className="dot"></span> SYSTEMS NOMINAL</span>
          </div>
        </div>
        <div className="header-right">
          <button className="primary-action-btn" onClick={() => onViewChange('planner')}>
            <Plus size={16} /> NEW TASK
          </button>
        </div>
      </header>

      {/* 2. Quick Summary Cards */}
      <section className="dash-v2-summary">
        <div className="summary-v2-card">
          <div className="s-v2-icon blue"><Target size={20} /></div>
          <div className="s-v2-info">
            <span className="s-v2-label">Active Goals</span>
            <span className="s-v2-value">{stats.goals}</span>
            <span className="s-v2-trend positive">On Track</span>
          </div>
        </div>
        <div className="summary-v2-card">
          <div className="s-v2-icon purple"><Brain size={20} /></div>
          <div className="s-v2-info">
            <span className="s-v2-label">Pending Tasks</span>
            <span className="s-v2-value">{stats.tasks}</span>
            <span className="s-v2-trend">Daily Load</span>
          </div>
        </div>
        <div className="summary-v2-card">
          <div className="s-v2-icon green"><RefreshCw size={20} /></div>
          <div className="s-v2-info">
            <span className="s-v2-label">Habit Streak</span>
            <span className="s-v2-value">{stats.habits}</span>
            <span className="s-v2-trend positive">Optimized</span>
          </div>
        </div>
        <div className="summary-v2-card">
          <div className="s-v2-icon cyan"><Database size={20} /></div>
          <div className="s-v2-info">
            <span className="s-v2-label">Liquidity</span>
            <span className="s-v2-value">${stats.balance.toLocaleString()}</span>
            <span className="s-v2-trend positive"><TrendingUp size={12} /> 5.2%</span>
          </div>
        </div>
        <div className="summary-v2-card">
          <div className="s-v2-icon red"><Activity size={20} /></div>
          <div className="s-v2-info">
            <span className="s-v2-label">Health Marker</span>
            <span className="s-v2-value">{stats.health} <span className="s-sub">bpm</span></span>
            <span className="s-v2-trend">Resting</span>
          </div>
        </div>
      </section>

      {/* 3. Main Content Grid */}
      <section className="dash-v2-grid">
        <div className="dash-v2-main">
          <div className="module-preview-grid">
            
            {/* Mission Card */}
            <div className="module-preview-card">
              <div className="mp-header">
                <div className="mp-title">
                  <Target size={16} className="t-blue" />
                  <span>Goals</span>
                </div>
                <button className="mp-action" onClick={() => onViewChange('goals')}>Manage</button>
              </div>
              <div className="mp-body">
                {data.goals?.slice(0, 2).map((g: any, i: number) => (
                  <div key={i} className="mp-item">
                    <div className="mp-item-info">
                      <span className="mp-item-name">{g.title}</span>
                      <span className="mp-item-sub">{g.progress}% Complete</span>
                    </div>
                    <div className="mp-progress-mini"><div className="mp-fill" style={{ width: `${g.progress}%`, background: g.color }}></div></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Planner Card */}
            <div className="module-preview-card">
              <div className="mp-header">
                <div className="mp-title">
                  <Brain size={16} className="t-purple" />
                  <span>Planner</span>
                </div>
                <button className="mp-action" onClick={() => onViewChange('planner')}>Go to Brain</button>
              </div>
              <div className="mp-body">
                {data.tasks?.filter((t: any) => t.date === todayStr).slice(0, 3).map((t: any, i: number) => (
                  <div key={i} className={`mp-task-mini ${t.status === 'completed' ? 'done' : ''}`}>
                    {t.status === 'completed' ? <CheckCircle2 size={12} /> : <div className="dot"></div>}
                    <span className="mp-task-name">{t.title}</span>
                    <span className="mp-task-time">{t.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Habits Card */}
            <div className="module-preview-card">
              <div className="mp-header">
                <div className="mp-title">
                  <RefreshCw size={16} className="t-green" />
                  <span>Habits</span>
                </div>
                <button className="mp-action" onClick={() => onViewChange('habits')}>View Loops</button>
              </div>
              <div className="mp-body">
                <div className="mp-habit-overview">
                  {data.habits?.slice(0, 3).map((h: any, i: number) => (
                    <div key={i} className={`mp-habit-dot ${h.completedDates?.includes(todayStr) ? 'done' : ''}`} title={h.name}>
                      {h.name[0]}
                    </div>
                  ))}
                  <div className="mp-habit-more">+{Math.max(0, (data.habits?.length || 0) - 3)} More</div>
                </div>
                <p className="mp-hint">Daily sync: 82% complete</p>
              </div>
            </div>

            {/* Projects Card */}
            <div className="module-preview-card">
              <div className="mp-header">
                <div className="mp-title">
                  <FolderKanban size={16} className="t-cyan" />
                  <span>Projects</span>
                </div>
                <button className="mp-action" onClick={() => onViewChange('projects')}>Explore</button>
              </div>
              <div className="mp-body">
                <div className="mp-project-list">
                  {data.projects?.slice(0, 2).map((p: any, i: number) => (
                    <div key={i} className="mp-proj-mini">
                      <span className="mp-proj-name">{p.name}</span>
                      <span className="mp-proj-status" data-status={p.status}>{p.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Skills Card */}
            <div className="module-preview-card">
              <div className="mp-header">
                <div className="mp-title">
                  <Cpu size={16} className="t-blue" />
                  <span>Skills</span>
                </div>
                <button className="mp-action" onClick={() => onViewChange('skills')}>Calibrate</button>
              </div>
              <div className="mp-body">
                <div className="mp-skill-flow">
                   {data.skills?.slice(0, 3).map((s: any, i: number) => (
                     <div key={i} className="mp-skill-hex">{s.icon || '🧠'}</div>
                   ))}
                </div>
                <p className="mp-hint">Mastery Average: 64%</p>
              </div>
            </div>

             {/* Knowledge Vault Card */}
             <div className="module-preview-card">
              <div className="mp-header">
                <div className="mp-title">
                  <Lock size={16} className="t-purple" />
                  <span>Vault</span>
                </div>
                <button className="mp-action" onClick={() => onViewChange('vault')}>Access</button>
              </div>
              <div className="mp-body">
                 <div className="mp-vault-preview">
                    <div className="v-node">Neural Architecture.md</div>
                    <div className="v-node">Market Strategy Q4.pdf</div>
                 </div>
              </div>
            </div>

          </div>
        </div>

        {/* 4. Recent Activity / Insights Panel */}
        <aside className="dash-v2-sidebar">
          <div className="sidebar-section">
            <h3 className="s-v2-heading"><Zap size={14} /> Neural Pulse</h3>
            <div className="activity-v2-list">
              <div className="activity-v2-item">
                <div className="act-dot green"></div>
                <div className="act-content">
                  <p>Goal <strong>"Skill Mastery"</strong> calibrated to 40%.</p>
                  <span>2h ago</span>
                </div>
              </div>
              <div className="activity-v2-item">
                <div className="act-dot blue"></div>
                <div className="act-content">
                  <p>Financial report: Revenue sync complete.</p>
                  <span>5h ago</span>
                </div>
              </div>
              <div className="activity-v2-item">
                <div className="act-dot purple"></div>
                <div className="act-content">
                  <p>Planner updated for metabolic peak.</p>
                  <span>8h ago</span>
                </div>
              </div>
            </div>
          </div>

          <div className="sidebar-section promo">
            <div className="promo-card">
              <h3>System Insight</h3>
              <p>Your cognitive load is optimized for complex problem solving until 14:00.</p>
              <button className="promo-btn">View Analysis <ChevronRight size={14} /></button>
            </div>
          </div>
        </aside>
      </section>

      <style>{`
        .dashboard-v2-container {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
          color: white;
          animation: dashboardIn 0.8s cubic-bezier(0.16, 1, 0.3, 1);
          max-width: 1400px;
          margin: 0 auto;
        }

        @keyframes dashboardIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .dash-v2-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .dash-v2-title {
          font-family: var(--font-heading);
          font-size: 2.5rem;
          font-weight: 800;
          margin: 0;
          letter-spacing: -1px;
        }

        .dash-v2-title span { color: var(--primary-glow); }

        .dash-v2-meta {
          display: flex;
          gap: 1.5rem;
          margin-top: 0.5rem;
          color: var(--text-secondary);
          font-size: 0.85rem;
          font-weight: 600;
        }

        .meta-item { display: flex; align-items: center; gap: 0.5rem; }
        .status-indicator-v2 { display: flex; align-items: center; gap: 0.6rem; color: #00ff88; font-family: monospace; font-size: 0.75rem; letter-spacing: 1px; }
        .status-indicator-v2 .dot { width: 6px; height: 6px; background: #00ff88; border-radius: 50%; box-shadow: 0 0 10px #00ff88; }

        .primary-action-btn {
          background: var(--premium-gradient);
          color: white;
          border: none;
          padding: 0.8rem 1.6rem;
          border-radius: 12px;
          font-weight: 800;
          font-size: 0.8rem;
          display: flex;
          align-items: center;
          gap: 0.8rem;
          cursor: pointer;
          transition: 0.3s;
          box-shadow: 0 4px 15px rgba(112, 0, 255, 0.3);
        }

        .primary-action-btn:hover { transform: translateY(-2px); filter: brightness(1.2); }

        /* Summary Cards */
        .dash-v2-summary {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 1.2rem;
        }

        .summary-v2-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 20px;
          padding: 1.2rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          transition: all 0.3s;
        }

        .summary-v2-card:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: rgba(255, 255, 255, 0.1);
          transform: translateY(-4px);
        }

        .s-v2-icon {
          width: 40px;
          height: 40px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.03);
        }

        .s-v2-icon.blue { color: #00f2ff; background: rgba(0, 242, 255, 0.1); }
        .s-v2-icon.purple { color: #8b5cf6; background: rgba(139, 92, 246, 0.1); }
        .s-v2-icon.green { color: #10b981; background: rgba(16, 185, 129, 0.1); }
        .s-v2-icon.cyan { color: #06b6d4; background: rgba(6, 182, 212, 0.1); }
        .s-v2-icon.red { color: #ef4444; background: rgba(239, 68, 68, 0.1); }

        .s-v2-info { display: flex; flex-direction: column; gap: 0.2rem; }
        .s-v2-label { font-size: 0.65rem; color: var(--text-secondary); text-transform: uppercase; font-weight: 800; letter-spacing: 1px; }
        .s-v2-value { font-size: 1.5rem; font-weight: 800; }
        .s-sub { font-size: 0.8rem; color: var(--text-secondary); }
        .s-v2-trend { font-size: 0.7rem; font-weight: 700; color: var(--text-secondary); opacity: 0.6; display: flex; align-items: center; gap: 0.3rem; }
        .s-v2-trend.positive { color: #00ff88; opacity: 1; }

        /* Hub Grid */
        .dash-v2-grid {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 2rem;
        }

        .module-preview-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }

        .module-preview-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 24px;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.2rem;
          transition: 0.3s;
        }

        .module-preview-card:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: rgba(255, 255, 255, 0.1);
        }

        .mp-header { display: flex; justify-content: space-between; align-items: center; }
        .mp-title { display: flex; align-items: center; gap: 0.8rem; font-weight: 800; font-size: 0.95rem; }
        .mp-action {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.05);
          color: var(--text-secondary);
          padding: 0.4rem 0.8rem;
          border-radius: 8px;
          font-size: 0.7rem;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }
        .mp-action:hover { background: rgba(255, 255, 255, 0.1); color: white; }

        .t-blue { color: #00f2ff; }
        .t-purple { color: #8b5cf6; }
        .t-green { color: #10b981; }
        .t-cyan { color: #06b6d4; }

        .mp-body { flex: 1; display: flex; flex-direction: column; gap: 1rem; }

        .mp-item { display: flex; flex-direction: column; gap: 0.5rem; }
        .mp-item-info { display: flex; justify-content: space-between; align-items: center; }
        .mp-item-name { font-size: 0.85rem; font-weight: 600; }
        .mp-item-sub { font-size: 0.7rem; color: var(--text-secondary); }
        .mp-progress-mini { height: 4px; background: rgba(255, 255, 255, 0.05); border-radius: 2px; overflow: hidden; }
        .mp-fill { height: 100%; transition: width 1s ease; }

        .mp-task-mini { display: flex; align-items: center; gap: 0.8rem; padding: 0.6rem; background: rgba(255,255,255,0.02); border-radius: 10px; }
        .mp-task-mini .dot { width: 6px; height: 6px; border-radius: 50%; background: #8b5cf6; }
        .mp-task-mini.done { opacity: 0.4; }
        .mp-task-name { flex: 1; font-size: 0.8rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .mp-task-time { font-size: 0.7rem; color: var(--text-secondary); }

        .mp-habit-overview { display: flex; gap: 0.8rem; align-items: center; }
        .mp-habit-dot { width: 32px; height: 32px; border-radius: 10px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 800; border: 1px solid rgba(255,255,255,0.05); }
        .mp-habit-dot.done { background: #10b981; border-color: #10b981; box-shadow: 0 0 10px rgba(16, 185, 129, 0.3); }
        .mp-habit-more { font-size: 0.7rem; color: var(--text-secondary); font-weight: 700; }
        .mp-hint { font-size: 0.7rem; color: var(--text-secondary); margin: 0; }

        .mp-project-list { display: flex; flex-direction: column; gap: 0.5rem; }
        .mp-proj-mini { display: flex; justify-content: space-between; padding: 0.8rem; background: rgba(255,255,255,0.02); border-radius: 12px; }
        .mp-proj-name { font-size: 0.8rem; font-weight: 600; }
        .mp-proj-status { font-size: 0.6rem; font-weight: 800; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; background: rgba(255,255,255,0.05); color: var(--text-secondary); }
        .mp-proj-status[data-status="active"] { color: #00f2ff; background: rgba(0, 242, 255, 0.1); }

        .mp-skill-flow { display: flex; gap: 1rem; }
        .mp-skill-hex { width: 40px; height: 40px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }

        .mp-vault-preview { display: grid; grid-template-columns: 1fr; gap: 0.6rem; }
        .v-node { font-size: 0.75rem; color: var(--text-secondary); padding: 0.5rem 0.8rem; background: rgba(255,255,255,0.02); border-radius: 8px; border-left: 2px solid var(--primary-glow); }

        /* Pulse / Activity Sidebar */
        .dash-v2-sidebar { display: flex; flex-direction: column; gap: 2rem; }
        .sidebar-section { background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 24px; padding: 1.5rem; }
        .s-v2-heading { font-size: 0.8rem; font-weight: 800; text-transform: uppercase; color: var(--text-secondary); margin-bottom: 1.2rem; display: flex; align-items: center; gap: 0.6rem; }
        
        .activity-v2-list { display: flex; flex-direction: column; gap: 1.2rem; }
        .activity-v2-item { display: flex; gap: 1rem; }
        .act-dot { width: 8px; height: 8px; border-radius: 50%; margin-top: 0.4rem; flex-shrink: 0; }
        .act-dot.green { background: #10b981; box-shadow: 0 0 8px #10b981; }
        .act-dot.blue { background: #00f2ff; box-shadow: 0 0 8px #00f2ff; }
        .act-dot.purple { background: #8b5cf6; box-shadow: 0 0 8px #8b5cf6; }
        .act-content p { font-size: 0.8rem; margin: 0; line-height: 1.4; }
        .act-content span { font-size: 0.7rem; color: var(--text-secondary); }

        .promo-card { position: relative; overflow: hidden; }
        .promo-card h3 { font-size: 1.1rem; margin-bottom: 0.8rem; }
        .promo-card p { font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 1.5rem; }
        .promo-btn { background: none; border: none; color: var(--primary-glow); font-weight: 800; font-size: 0.75rem; padding: 0; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; }

        .dashboard-loading-v2 { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2rem; color: var(--text-secondary); }
        .sys-loader-beam { width: 200px; height: 2px; background: rgba(255,255,255,0.05); border-radius: 1px; overflow: hidden; position: relative; }
        .sys-loader-beam::after { content: ''; position: absolute; left: -100%; top: 0; height: 100%; width: 100%; background: var(--primary-glow); animation: beamFlow 1.5s infinite; filter: blur(2px); }
        @keyframes beamFlow { 0% { left: -100%; } 100% { left: 100%; } }

        @media (max-width: 1200px) {
          .dash-v2-grid { grid-template-columns: 1fr; }
          .dash-v2-summary { grid-template-columns: repeat(3, 1fr); }
        }

        @media (max-width: 768px) {
          .dash-v2-summary { grid-template-columns: 1fr 1fr; }
          .module-preview-grid { grid-template-columns: 1fr; }
          .dash-v2-header { flex-direction: column; align-items: flex-start; gap: 1.5rem; }
          .header-right { width: 100%; }
          .primary-action-btn { width: 100%; justify-content: center; }
        }
      `}</style>
    </div>
  );
};

export default DashboardOverview;
