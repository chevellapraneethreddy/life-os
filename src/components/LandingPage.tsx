import React from 'react';
import { 
  Target, 
  Brain, 
  Shield, 
  ArrowRight, 
  Database, 
  RefreshCw, 
  Cpu, 
  FolderKanban, 
  Activity, 
  Lock,
  Zap,
  Globe,
  Layout,
  MousePointer2,
  CheckCircle2, 
  Rocket,
  Monitor
} from 'lucide-react';
import DashboardMockup from './DashboardMockup';
import PricingSection from './PricingSection';

interface LandingPageProps {
  onOpenDashboard: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onOpenDashboard }) => {
  const coreSystems = [
    { icon: Target, title: 'Goal Engine', desc: 'Define and track high-impact objectives with dynamic radar visualization.' },
    { icon: Brain, title: 'Neural Planner', desc: 'AI-driven task curation that adapts to your cognitive peak performance cycles.' },
    { icon: RefreshCw, title: 'Habit Matrix', desc: 'Behavioral conditioning through atomic streak loops and recursive feedback.' },
    { icon: Database, title: 'Finance Control', desc: 'Real-time liquidity tracking and autonomous financial intelligence.' },
    { icon: FolderKanban, title: 'Project Nexus', desc: 'Orchestrate complex missions with multi-layered deadline precision.' },
    { icon: Lock, title: 'Knowledge Vault', desc: 'Secure encryption of your intellectual architecture and research notes.' },
  ];

  const whyLifeOS = [
    { icon: Zap, title: 'AI-Powered Planning', desc: 'Machine learning algorithms that optimize your daily flow for maximum impact.' },
    { icon: Globe, title: 'All-In-One Matrix', desc: 'A unified operating system for every aspect of your biological and digital life.' },
    { icon: Activity, title: 'Life Analytics', desc: 'Deep-spectrum data visualization of your personal evolution and progress metrics.' },
    { icon: Cpu, title: 'Futuristic Interface', desc: 'High-fidelity, responsive command center designed for modern life architects.' },
  ];

  const howItWorks = [
    { step: '01', title: 'Define Goals', desc: 'Input your core missions and long-term vision into the Goal Engine.' },
    { step: '02', title: 'Organize Systems', desc: 'Configure your habits, finances, and projects within the neural grid.' },
    { step: '03', title: 'Execute with AI', desc: 'Allow the Neural Planner to curate your daily focus for peak efficiency.' },
    { step: '04', title: 'Track Progress', desc: 'Monitor your evolution through real-time biometric and performance data.' },
  ];

  return (
    <div className="landing-container scroll-container">
      {/* Navigation */}
      <nav className="landing-nav glass-nav-header">
        <div className="logo white">Life<span>OS</span></div>
        <div className="nav-links-desktop">
          <a href="#systems">Intelligence</a>
          <a href="#why">Advantage</a>
          <a href="#how">Workflow</a>
          <a href="#preview">Interface</a>
        </div>
        <button className="nav-cta premium-btn" onClick={onOpenDashboard}>INITIALIZE SYSTEM</button>
      </nav>

      {/* Hero Section */}
      <section className="hero-section full-height">
        <div className="hero-content">
          <div className="badge pulse-glow">SYSTEM VERSION 4.0.2 // STABLE</div>
          <h1 className="hero-title">Orchestrate Your<br/><span>Digital Soul</span></h1>
          <p className="hero-text">
            The world's first recursive life intelligence system. LifeOS synchronizes your 
            metabolic cycles, cognitive outputs, and strategic missions into a single high-fidelity neural interface.
          </p>
          <div className="hero-btns-v2">
            <button className="primary-btn-glow" onClick={onOpenDashboard}>
              Open Portal <ArrowRight size={20} />
            </button>
            <button className="secondary-btn-border">Read Ops Manual</button>
          </div>
        </div>
        <div className="hero-visual-v2">
          <div className="rotating-rings"></div>
          <div className="floating-core"></div>
        </div>
      </section>

      {/* Core Systems Section */}
      <section className="landing-section" id="systems">
        <div className="section-header center">
          <h2 className="section-title">Core <span>Systems</span></h2>
          <p className="section-subtitle">The foundational modules of your personal operating system.</p>
        </div>
        <div className="core-grid">
          {coreSystems.map((sys, i) => (
            <div className="core-card" key={i}>
              <sys.icon className="core-icon" />
              <h3>{sys.title}</h3>
              <p>{sys.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why LifeOS Section */}
      <section className="landing-section alt-bg" id="why">
        <div className="section-header">
          <h2 className="section-title">The LifeOS <span>Advantage</span></h2>
          <p className="section-subtitle">Why elite performers choose LifeOS for high-impact living.</p>
        </div>
        <div className="advantage-grid">
          {whyLifeOS.map((adv, i) => (
            <div className="advantage-item" key={i}>
              <div className="adv-icon-wrapper">
                <adv.icon size={24} />
              </div>
              <div className="adv-text">
                <h3>{adv.title}</h3>
                <p>{adv.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="landing-section" id="how">
        <div className="section-header center">
          <h2 className="section-title">System <span>Workflow</span></h2>
          <p className="section-subtitle">Transmuting vision into reality through algorithmic precision.</p>
        </div>
        <div className="workflow-steps">
          {howItWorks.map((step, i) => (
            <div className="step-card" key={i}>
              <div className="step-number">{step.step}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
              {i < howItWorks.length - 1 && <div className="step-arrow"><ArrowRight size={24} /></div>}
            </div>
          ))}
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section className="landing-section preview-section" id="preview">
        <div className="section-header center">
          <h2 className="section-title">Dashboard <span>Preview</span></h2>
          <p className="section-subtitle">Your synchronized command center, accessible anywhere.</p>
        </div>
        
        <div className="preview-outer-wrapper">
          <div className="preview-glow-bg"></div>
          
          <div className="preview-container">
            <div className="preview-frame premium-frame">
              <DashboardMockup />
            </div>
            
            <div className="preview-caption">
              <Monitor size={14} /> LIVE DASHBOARD PREVIEW // SYSTEM v4.0.2
            </div>
            
            {/* Optional floating highlights */}
            <div className="floating-highlight h-1">
              <span className="h-dot"></span>
              <span className="h-text">Neural Core Integration</span>
            </div>
            <div className="floating-highlight h-2">
              <span className="h-dot"></span>
              <span className="h-text">Zero-Latency Data Streams</span>
            </div>
          </div>
        </div>
      </section>

      {/* Call To Action */}
      <section className="cta-section">
        <div className="cta-content">
          <Rocket size={48} className="cta-icon" />
          <h2>Ready to Evolve?</h2>
          <p>Join the next generation of high-performance architects and orchestrate your existence with LifeOS.</p>
          <div className="cta-btns">
            <button className="cta-primary" onClick={onOpenDashboard}>Initialize Account</button>
            <button className="cta-secondary" onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}>
              View Optimization Plans
            </button>
          </div>
        </div>
      </section>

      {/* Pricing Matrix */}
      <PricingSection />

      <footer className="landing-footer-v2">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="logo white">Life<span>OS</span></div>
            <p>The OS for human potential.</p>
          </div>
          <div className="footer-links">
            <div className="link-col">
              <h4>Product</h4>
              <a href="#core">Modules</a>
              <a href="#network">Infrastructure</a>
              <a href="#security">Security</a>
            </div>
            <div className="link-col">
              <h4>Company</h4>
              <a href="#">About</a>
              <a href="#">Research</a>
              <a href="#">Careers</a>
            </div>
            <div className="link-col">
              <h4>Support</h4>
              <a href="#">Docs</a>
              <a href="#">Discord</a>
              <a href="#">Contact</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Antigravity Systems. All rights reserved. Neural link established.</p>
          <div className="status-indicator">
            <span className="dot"></span> SYSTEM ONLINE
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
