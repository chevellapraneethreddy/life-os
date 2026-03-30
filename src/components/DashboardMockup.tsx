import React from 'react';
import { 
  LayoutDashboard, Target, Brain, Cpu, Database, 
  FolderKanban, Activity, Lock, RefreshCw, 
  Flame, CheckCircle2, Clock, Zap
} from 'lucide-react';

const DashboardMockup: React.FC = () => {
  return (
    <div className="mockup-window">
      {/* Window Controls */}
      <div className="window-header">
        <div className="window-dots">
          <span className="dot red"></span>
          <span className="dot yellow"></span>
          <span className="dot green"></span>
        </div>
        <div className="window-title">LifeOS v4.0.2</div>
      </div>

      <div className="mockup-content">
        {/* Mock Sidebar */}
        <aside className="mock-sidebar">
          <div className="mock-logo">L<span>OS</span></div>
          <div className="mock-nav">
            <div className="mock-nav-item active"><LayoutDashboard size={14} /></div>
            <div className="mock-nav-item"><Target size={14} /></div>
            <div className="mock-nav-item"><Brain size={14} /></div>
            <div className="mock-nav-item"><Cpu size={14} /></div>
            <div className="mock-nav-item"><Database size={14} /></div>
            <div className="mock-nav-item"><FolderKanban size={14} /></div>
            <div className="mock-nav-item"><Activity size={14} /></div>
            <div className="mock-nav-item"><Lock size={14} /></div>
            <div className="mock-nav-item"><RefreshCw size={14} /></div>
          </div>
        </aside>

        {/* Mock Main Area */}
        <main className="mock-main">
          <header className="mock-header">
            <h2>Network Overview</h2>
            <div className="mock-status">ALL SYSTEMS NOMINAL</div>
          </header>

          <div className="mock-grid">
            {/* Card 1: Mission Control */}
            <div className="mock-card span-4 row-2">
              <div className="card-lbl"><Target size={10} /> MISSION CONTROL</div>
              <div className="radar-placeholder">
                <div className="radar-circle"></div>
                <div className="radar-web"></div>
              </div>
              <div className="mock-stats">
                <div className="ms-item"><span>Total</span><strong>12</strong></div>
                <div className="ms-item"><span>Active</span><strong>5</strong></div>
              </div>
            </div>

            {/* Card 2: Neural Planner */}
            <div className="mock-card span-5 row-2">
                <div className="card-lbl"><Brain size={10} /> NEURAL PLANNER</div>
                <div className="mock-tasks">
                    <div className="m-task done"><CheckCircle2 size={12} /><span>Deep Work: Neural Architecture</span></div>
                    <div className="m-task"><div className="m-check"></div><span>AI Strategy Sync</span></div>
                    <div className="m-task"><div className="m-check"></div><span>Skill Lab: Web3 Integration</span></div>
                </div>
                <div className="m-planner-footer">
                    <div className="m-btn-small">Add Parameter</div>
                </div>
            </div>

            {/* Card 3: Habit Matrix */}
            <div className="mock-card span-3">
                <div className="card-lbl"><RefreshCw size={10} /> HABIT MATRIX</div>
                <div className="m-habit-stat">
                    <span className="m-val">12</span>
                    <span className="m-unit"><Flame size={12} color="#ffaa00" /> STREAK</span>
                </div>
            </div>

            {/* Card 4: Finance */}
            <div className="mock-card span-3">
                <div className="card-lbl"><Database size={10} /> LIQUIDITY</div>
                <div className="m-finance-val">$12,450</div>
                <div className="m-trend-up">+5.2%</div>
            </div>

            {/* Card 5: Health */}
            <div className="mock-card span-4">
                <div className="card-lbl"><Activity size={10} /> SYSTEM VITALS</div>
                <div className="m-vitals-row">
                    <div className="v-dot"></div>
                    <div className="v-line"></div>
                </div>
            </div>

            {/* Card 6: Skills */}
            <div className="mock-card span-4">
                <div className="card-lbl"><Cpu size={10} /> NEURAL SKILLS</div>
                <div className="m-skill-bar-container">
                    <div className="m-skill-bar" style={{ width: '85%' }}></div>
                </div>
            </div>

             {/* Card 7: Projects */}
             <div className="mock-card span-4">
                <div className="card-lbl"><FolderKanban size={10} /> PROJECT NEXUS</div>
                <div className="m-project-item">
                    <span>ZeroLift Website</span>
                    <div className="m-p-bar"></div>
                </div>
            </div>
          </div>
        </main>
      </div>

      <style>{`
        .mockup-window {
          background: #0d1117;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 30px 60px rgba(0,0,0,0.6);
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 10;
          display: flex;
          flex-direction: column;
          font-family: 'Inter', sans-serif;
          transform: perspective(1000px) rotateX(2deg);
        }

        .window-header {
          background: rgba(255, 255, 255, 0.05);
          padding: 8px 16px;
          display: flex;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .window-dots { display: flex; gap: 6px; }
        .window-dots .dot { width: 8px; height: 8px; border-radius: 50%; opacity: 0.6; }
        .dot.red { background: #ff5f56; }
        .dot.yellow { background: #ffbd2e; }
        .dot.green { background: #27c93f; }

        .window-title { font-size: 10px; color: rgba(255, 255, 255, 0.3); letter-spacing: 1px; text-transform: uppercase; font-weight: 700; }

        .mockup-content { flex: 1; display: flex; overflow: hidden; }

        .mock-sidebar {
          width: 45px;
          background: rgba(0, 0, 0, 0.3);
          border-right: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 12px 0;
          gap: 15px;
        }

        .mock-logo { font-size: 10px; font-weight: 900; color: white; margin-bottom: 10px; }
        .mock-logo span { color: #00f2ff; }

        .mock-nav { display: flex; flex-direction: column; gap: 10px; }
        .mock-nav-item { width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; color: rgba(255, 255, 255, 0.2); border-radius: 6px; }
        .mock-nav-item.active { background: rgba(0, 242, 255, 0.1); color: #00f2ff; }

        .mock-main { flex: 1; padding: 15px; display: flex; flex-direction: column; gap: 12px; overflow: hidden; }

        .mock-header { display: flex; flex-direction: column; gap: 2px; }
        .mock-header h2 { font-size: 18px; margin: 0; font-weight: 800; color: white; letter-spacing: -0.5px; }
        .mock-status { font-size: 7px; color: #00ff88; font-weight: 800; letter-spacing: 1.5px; }

        .mock-grid {
          display: grid;
          grid-template-columns: repeat(12, 1fr);
          grid-auto-rows: 60px;
          gap: 10px;
          flex: 1;
        }

        .mock-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .span-4 { grid-column: span 4; }
        .span-5 { grid-column: span 5; }
        .span-3 { grid-column: span 3; }
        .row-2 { grid-row: span 2; }

        .card-lbl { font-size: 6px; font-weight: 800; color: rgba(255, 255, 255, 0.3); text-transform: uppercase; letter-spacing: 0.5px; display: flex; align-items: center; gap: 4px; }

        .radar-placeholder { flex: 1; position: relative; display: flex; justify-content: center; align-items: center; opacity: 0.5; }
        .radar-circle { width: 40px; height: 40px; border: 1px dashed rgba(0, 242, 255, 0.2); border-radius: 50%; }
        .radar-web { position: absolute; inset: 0; background: radial-gradient(circle, rgba(0, 242, 255, 0.1) 0%, transparent 70%); }

        .mock-stats { display: flex; gap: 10px; }
        .ms-item { display: flex; flex-direction: column; }
        .ms-item span { font-size: 5px; color: rgba(255, 255, 255, 0.3); }
        .ms-item strong { font-size: 10px; color: white; }

        .mock-tasks { display: flex; flex-direction: column; gap: 6px; }
        .m-task { display: flex; align-items: center; gap: 6px; font-size: 8px; color: white; white-space: nowrap; overflow: hidden; }
        .m-task.done { color: #00ff88; opacity: 0.7; }
        .m-check { width: 10px; height: 10px; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 3px; }

        .m-planner-footer { margin-top: auto; }
        .m-btn-small { padding: 4px 8px; background: #7000ff; border-radius: 4px; font-size: 6px; width: fit-content; font-weight: 700; }

        .m-habit-stat { display: flex; align-items: baseline; gap: 4px; }
        .m-val { font-size: 18px; font-weight: 900; }
        .m-unit { font-size: 6px; color: #ffaa00; font-weight: 800; display: flex; align-items: center; gap: 2px; }

        .m-finance-val { font-size: 16px; font-weight: 800; color: white; }
        .m-trend-up { font-size: 7px; color: #00ff88; font-weight: 800; }

        .m-vitals-row { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4px; }
        .v-dot { width: 4px; height: 4px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 5px #ef4444; }
        .v-line { height: 1px; background: rgba(255, 255, 255, 0.1); width: 80%; }

        .m-skill-bar-container { height: 4px; background: rgba(255, 255, 255, 0.05); border-radius: 2px; overflow: hidden; margin-top: 4px; }
        .m-skill-bar { height: 100%; background: #00f2ff; box-shadow: 0 0 5px #00f2ff; }

        .m-p-bar { height: 4px; background: rgba(255, 255, 255, 0.1); border-radius: 2px; margin-top: 2px; position: relative; overflow: hidden; }
        .m-p-bar::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 65%; background: #7000ff; }
        .m-project-item span { font-size: 7px; color: white; }

        @media (max-width: 768px) {
          .mockup-window { transform: none; aspect-ratio: auto; min-height: 400px; }
          .mock-grid { display: none; }
          .mock-main::after { content: 'SYSTEM ACTIVE'; color: #00f2ff; font-weight: 900; font-size: 20px; flex: 1; display: flex; align-items: center; justify-content: center; opacity: 0.2; }
        }
      `}</style>
    </div>
  );
};

export default DashboardMockup;
