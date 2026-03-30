import React from 'react';
import { 
  LayoutDashboard, 
  Target, 
  Brain, 
  Cpu, 
  Database, 
  FolderKanban, 
  Activity, 
  Lock, 
  RefreshCw,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'planner', label: 'Planner', icon: Brain },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'skills', label: 'Skills', icon: Cpu },
    { id: 'money', label: 'Money', icon: Database },
    { id: 'health', label: 'Health', icon: Activity },
    { id: 'habits', label: 'Habits', icon: RefreshCw },
    { id: 'vault', label: 'Vault', icon: Lock },
  ];

  return (
    <aside className="app-sidebar-v2">
      <div className="sidebar-header-v2">
        <div className="logo-v2">L<span>OS</span></div>
        <div className="system-tag-v2">v4.0.2</div>
      </div>

      <nav className="sidebar-nav-v2">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id} className={activeView === item.id ? 'active' : ''}>
              <button className="nav-btn-v2" onClick={() => onViewChange(item.id)}>
                <div className="nav-icon-wrapper">
                  <item.icon size={18} strokeWidth={2.5} />
                </div>
                <span className="nav-label-v2">{item.label}</span>
                {activeView === item.id && <div className="active-beam"></div>}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer-v2">
        <button className="logout-btn-v2" onClick={onLogout}>
          <LogOut size={16} />
          <span>TERMINATE</span>
        </button>
      </div>

      <style>{`
        .app-sidebar-v2 {
          width: 240px;
          height: 100vh;
          background: #020408;
          border-right: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          flex-direction: column;
          padding: 2.5rem 0;
          flex-shrink: 0;
          z-index: 1000;
          position: relative;
        }

        .sidebar-header-v2 {
          padding: 0 2.5rem;
          margin-bottom: 3.5rem;
          display: flex;
          align-items: baseline;
          gap: 0.8rem;
        }

        .logo-v2 { font-family: var(--font-heading); font-size: 1.6rem; font-weight: 950; letter-spacing: -1.5px; color: white; }
        .logo-v2 span { color: var(--primary-glow); }
        .system-tag-v2 { font-family: monospace; font-size: 0.6rem; color: var(--text-secondary); opacity: 0.5; letter-spacing: 1px; }

        .sidebar-nav-v2 { flex: 1; padding: 0 1.2rem; }
        .sidebar-nav-v2 ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.6rem; }

        .nav-btn-v2 {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 1.2rem;
          padding: 0.9rem 1.4rem;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          border-radius: 12px;
          cursor: pointer;
          font-weight: 700;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
        }

        .nav-icon-wrapper {
          opacity: 0.7;
          transition: 0.3s;
        }

        .nav-btn-v2:hover {
          color: white;
          background: rgba(255, 255, 255, 0.03);
        }

        .nav-btn-v2:hover .nav-icon-wrapper { opacity: 1; transform: scale(1.1); }

        li.active .nav-btn-v2 {
          color: white;
          background: rgba(255, 255, 255, 0.04);
        }

        li.active .nav-icon-wrapper { color: var(--primary-glow); opacity: 1; }
        
        .active-beam {
          position: absolute;
          left: 0;
          top: 25%;
          bottom: 25%;
          width: 3px;
          background: var(--primary-glow);
          border-radius: 0 4px 4px 0;
          box-shadow: 0 0 10px var(--primary-glow);
        }

        .sidebar-footer-v2 {
          padding: 0 1.5rem;
          margin-top: 2rem;
        }

        .logout-btn-v2 {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 77, 77, 0.03);
          border: 1px solid rgba(255, 77, 77, 0.1);
          border-radius: 12px;
          color: rgba(255, 77, 77, 0.8);
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 2px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .logout-btn-v2:hover {
          background: rgba(255, 77, 77, 0.1);
          color: #ff4d4d;
          border-color: #ff4d4d;
        }

        @media (max-width: 1024px) {
          .app-sidebar-v2 { width: 80px; padding: 2.5rem 0.8rem; }
          .nav-label-v2, .logo-v2 span, .system-tag-v2, .logout-btn-v2 span { display: none; }
          .sidebar-header-v2 { padding: 0; justify-content: center; }
          .nav-btn-v2 { padding: 1.2rem; justify-content: center; }
          .logo-v2 { font-size: 1.4rem; }
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
