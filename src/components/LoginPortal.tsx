import React, { useState } from 'react';
import { Shield, Lock, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LoginPortalProps {
  section: string;
  onClose: () => void;
}

const LoginPortal: React.FC<LoginPortalProps> = ({ section, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loginWithGoogle = async () => {
     const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin
      }
    });

    if (error) {
      console.error("Login error:", error.message);
    }
  };
  

  return (
    <div className="login-overlay" onClick={onClose}>
      <div className="login-modal" onClick={e => e.stopPropagation()}>
        <div className="login-header">
          <Shield className="shield-icon" size={40} />
          <h2>Security Clearance Required</h2>
          <p>Accessing Secure Node: <span>{section}</span></p>
        </div>
        
        <form className="login-form" onSubmit={e => e.preventDefault()}>
          <div className="input-group">
            <Lock size={18} />
            <input type="password" placeholder="ENTER ACCESS CODE" autoFocus />
          </div>
          <button type="submit" className="login-submit">
            AUTHENTICATE <ArrowRight size={18} />
          </button>
        </form>

        <div className="google-login-container" style={{ marginTop: '20px', textAlign: 'center' }}>
          <button onClick={loginWithGoogle}>
            Sign in with Google
          </button>
        </div>

        <div className="login-footer">
          <p>Multi-factor authentication enabled.</p>
          <button onClick={onClose} className="cancel-btn">Abort Mission</button>
        </div>
      </div>
    </div>
  );
};

export default LoginPortal;
