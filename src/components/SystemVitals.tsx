import React, { useState, useEffect } from 'react';
import { Activity, Clock, Cpu, Zap } from 'lucide-react';

const SystemVitals: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const [metrics, setMetrics] = useState({ cpu: 12, flux: 84, net: 0.8 });

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    const metricTimer = setInterval(() => {
      setMetrics({
        cpu: Math.floor(Math.random() * 20) + 5,
        flux: Math.floor(Math.random() * 15) + 80,
        net: parseFloat((Math.random() * 2 + 0.1).toFixed(1))
      });
    }, 3000);

    return () => {
      clearInterval(timer);
      clearInterval(metricTimer);
    };
  }, []);

  return (
    <div className="system-vitals">
      <div className="vital-item clock">
        <Clock size={16} />
        <span>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      
      <div className="vital-divider"></div>
      
      <div className="vital-item metric">
        <Cpu size={14} className="icon-cpu" />
        <span className="label">CPU</span>
        <span className="value">{metrics.cpu}%</span>
      </div>

      <div className="vital-item metric">
        <Zap size={14} className="icon-flux" />
        <span className="label">FLUX</span>
        <span className="value">{metrics.flux}%</span>
      </div>

      <div className="vital-item sync">
        <Activity size={14} className="icon-sync pulsing" />
        <span className="value">UPLINK ACTIVE</span>
      </div>
    </div>
  );
};

export default SystemVitals;
