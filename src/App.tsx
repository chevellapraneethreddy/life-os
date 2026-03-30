import React, { useEffect, useRef, useState } from 'react';
import GoalManager from './components/GoalManager';
import AIPlanner from './components/AIPlanner';
import SkillTracker from './components/SkillTracker';
import MoneyTracker from './components/MoneyTracker';
import ProjectManager from './components/ProjectManager';
import KnowledgeVault from './components/KnowledgeVault';
import HabitBuilder from './components/HabitBuilder';
import SystemLogin from './components/SystemLogin';
import ActionHub from './components/ActionHub';
import HealthTracker from './components/HealthTracker';
import AIChatbot from './components/AIChatbot';
import Sidebar from './components/Sidebar';
import LandingPortal from './components/LandingPortal';
import LandingPage from './components/LandingPage';
import DashboardOverview from './components/DashboardOverview';


// --- Particle Background Component ---
const ParticleBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles: any[] = [];
    const particleCount = 100;

    class Particle {
      x: number; y: number; size: number; speedX: number; speedY: number; 
      opacity: number; color: string;

      constructor() {
        this.x = Math.random() * (canvas?.width || 800);
        this.y = Math.random() * (canvas?.height || 600);
        this.size = Math.random() * 2 + 0.1;
        this.speedX = Math.random() * 0.2 - 0.1;
        this.speedY = Math.random() * 0.2 - 0.1;
        this.opacity = Math.random() * 0.3 + 0.1;
        const colors = ['#00f2ff', '#7000ff', '#ffffff'];
        this.color = colors[Math.floor(Math.random() * colors.length)] as string;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x > (canvas?.width || 800)) this.x = 0;
        if (this.x < 0) this.x = (canvas?.width || 800);
        if (this.y > (canvas?.height || 600)) this.y = 0;
        if (this.y < 0) this.y = (canvas?.height || 600);
      }

      draw() {
        if (!ctx) return;
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const init = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = Array.from({ length: particleCount }, () => new Particle());
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(); p.draw(); });
      requestAnimationFrame(animate);
    };

    window.addEventListener('resize', init);
    init();
    animate();
    return () => window.removeEventListener('resize', init);
  }, []);

  return <canvas ref={canvasRef} id="particle-canvas-container" />;
};

function App() {
  const [appState, setAppState] = useState<'landing' | 'portal' | 'login' | 'dashboard'>('portal');
  const [activeView, setActiveView] = useState('dashboard');

  const renderModule = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardOverview onViewChange={setActiveView} />;
      case 'goals': return <GoalManager />;
      case 'planner': return <AIPlanner />;
      case 'skills': return <SkillTracker />;
      case 'money': return <MoneyTracker />;
      case 'projects': return <ProjectManager />;
      case 'health': return <HealthTracker />;
      case 'vault': return <KnowledgeVault />;
      case 'habits': return <HabitBuilder />;
      default: return null;
    }
  };

  return (
    <div className="life-os-root">
      {appState === 'portal' && (
        <LandingPortal onInitialize={() => setAppState('landing')} />
      )}

      {appState === 'landing' && (
        <LandingPage onOpenDashboard={() => setAppState('login')} />
      )}

      {appState === 'login' && (
        <SystemLogin onAuthenticated={() => setAppState('dashboard')} />
      )}
      
      {appState === 'dashboard' && (
        <div className="app-shell">
          <ParticleBackground />
          <Sidebar 
            activeView={activeView} 
            onViewChange={setActiveView} 
            onLogout={() => setAppState('portal')} 
          />
          
          <div className="main-viewport">
            <main className="content-area">
              {renderModule()}
            </main>
          </div>

          <ActionHub />
          <AIChatbot />
        </div>
      )}
    </div>
  );
}

export default App;
