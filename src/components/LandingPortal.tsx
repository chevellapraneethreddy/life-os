import React, { useState, useEffect } from 'react';
import { Cpu, Zap, Shield, Loader2 } from 'lucide-react';

interface LandingPortalProps {
  onInitialize: () => void;
}

const LandingPortal: React.FC<LandingPortalProps> = ({ onInitialize }) => {
  const [bootStatus, setBootStatus] = useState<string>('System Idle');
  const [progress, setProgress] = useState(0);
  const [isInitializing, setIsInitializing] = useState(false);

  const bootLogs = [
    'Initializing Neural Core...',
    'Loading Anti-Gravity Matrix...',
    'Calibrating Orbital Sensors...',
    'Synergizing System Nodes...',
    'Establishing Secure Uplink...',
    'System Ready.'
  ];

  const handleInitialize = () => {
    setIsInitializing(true);
    let currentLog = 0;
    
    const interval = setInterval(() => {
      if (currentLog < bootLogs.length) {
        setBootStatus(bootLogs[currentLog]);
        setProgress(prev => Math.min(prev + (100 / bootLogs.length), 100));
        currentLog++;
      } else {
        clearInterval(interval);
        setTimeout(onInitialize, 1000); // Transition to dashboard
      }
    }, 600);
  };

  return (
    <div className="landing-portal">
      <div className="landing-content">
        <div className="core-node">
          <div className="inner-ring"></div>
          <div className="outer-ring"></div>
          <Cpu className="core-icon" size={60} />
        </div>
        
        <h1 className="landing-title">Life<span>OS</span></h1>
        <p className="landing-tagline">Advanced Intelligence Orchestration</p>

        {!isInitializing ? (
          <button className="init-btn" onClick={handleInitialize}>
            <Zap size={20} /> INITIALIZE SYSTEM
          </button>
        ) : (
          <div className="boot-sequence">
            <div className="boot-progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <div className="boot-log">
              <Loader2 className="spin" size={14} />
              <span>{bootStatus}</span>
            </div>
          </div>
        )}

        <div className="system-specs">
          <div className="spec">
            <Shield size={14} />
            <span>Encrypted Node: #L-OS-2026</span>
          </div>
          <div className="spec">
            <Zap size={14} />
            <span>Latency: 0.003ms</span>
          </div>
        </div>
      </div>
      
      <div className="scan-line"></div>
    </div>
  );
};

export default LandingPortal;
