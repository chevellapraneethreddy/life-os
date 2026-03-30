import React, { useState, useEffect } from 'react';
import { Shield, Lock, Fingerprint, Activity, Zap, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface SystemLoginProps {
  onAuthenticated: () => void;
}

const SystemLogin: React.FC<SystemLoginProps> = ({ onAuthenticated }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [status, setStatus] = useState('Awaiting Identity Verification');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setIsScanning(true);
    setStatus('Scanning Neural Signature...');
    
    let prog = 0;
    const interval = setInterval(() => {
      prog += 2;
      setScanProgress(prog);
      if (prog >= 100) {
        clearInterval(interval);
        setStatus('Identity Confirmed. Welcome, Commander.');
        setTimeout(onAuthenticated, 800);
      }
    }, 30);
  };

  const handleGoogleLogin = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/dashboard'
      }
    });

    if (error) {
      console.error("Google login failed:", error.message);
    }
  };

  return (
    <div className="system-login-fullscreen">
      <div className="holographic-container">
        {/* Decorative Background Elements */}
        <div className="hologram-grid"></div>
        <div className="radar-circle-outer"></div>
        <div className="radar-circle-inner"></div>

        <div className="login-box-glow">
          <div className="login-header-unique">
            <div className="hex-icon-container">
              <Shield size={32} className="hologram-cyan" />
            </div>
            <h1>Neural Link</h1>
            <div className="biometric-row">
              <Activity size={14} className="pulse-cyan" />
              <span>Bio-Sync: {isScanning ? `${scanProgress}%` : 'STANDBY'}</span>
            </div>
          </div>

          {!isScanning ? (
            <div className="auth-form-container">
              <form onSubmit={handleLogin} className="unique-login-form">
                <div className="input-vessel">
                  <Activity size={18} className="icon-fade" />
                  <input 
                    type="email" 
                    placeholder="Gmail Address" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoFocus 
                  />
                </div>
                <div className="input-vessel">
                  <Lock size={18} className="icon-fade" />
                  <input 
                    type="password" 
                    placeholder="Password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <button type="submit" className="login-neon-btn">
                  <span>ESTABLISH LINK</span>
                  <ChevronRight size={18} />
                </button>
              </form>

              <button onClick={handleGoogleLogin} className="google-login-btn">
                <img src="https://www.svgrepo.com/show/475656/google-color.svg" width="20" alt="Google" />
                <span>Continue with Google</span>
              </button>
            </div>
          ) : (
            <div className="scanning-vessel">
              <div className="fingerprint-container">
                <Fingerprint size={60} className="biometric-glow" />
                <div className="scan-bar" style={{ top: `${scanProgress}%` }}></div>
              </div>
              <div className="status-log-minimal">
                <Zap size={14} className="spin-cyan" />
                <span>{status}</span>
              </div>
            </div>
          )}

          <div className="neural-stats-footer">
            <div className="stat-unit">
              <span className="label">ENCRYPTION</span>
              <span className="value">RSA-4096</span>
            </div>
            <div className="stat-unit">
              <span className="label">PROTOCOL</span>
              <span className="value">W-SYNC 8.2</span>
            </div>
          </div>
        </div>

        {/* Floating Holographic Labels */}
        <div className="hologram-label label-tr">SECURE_NODE_ALPHA</div>
        <div className="hologram-label label-bl">UPLINK_STABLE_0.03MS</div>
      </div>
    </div>
  );
};

export default SystemLogin;
