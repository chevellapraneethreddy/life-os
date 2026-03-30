import React, { useState } from 'react';
import { Plus, DollarSign, CheckSquare, Book, Heart, MoreVertical } from 'lucide-react';

const ActionHub: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    { icon: <CheckSquare size={18} />, label: 'Add Task', color: '#00f2ff' },
    { icon: <DollarSign size={18} />, label: 'Log Expense', color: '#00ff88' },
    { icon: <Book size={18} />, label: 'New Note', color: '#7000ff' },
    { icon: <Heart size={18} />, label: 'Log Vital', color: '#ff00c8' },
  ];

  return (
    <div className={`action-hub ${isOpen ? 'open' : ''}`}>
      <div className="action-options">
        {actions.map((action, idx) => (
          <button 
            key={idx} 
            className="action-option" 
            style={{ 
              transitionDelay: `${idx * 0.05}s`,
              '--action-color': action.color 
            } as React.CSSProperties}
          >
            <span className="action-label">{action.label}</span>
            <div className="action-icon">{action.icon}</div>
          </button>
        ))}
      </div>
      
      <button className="hub-trigger" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <Plus className="rotate-45" size={24} /> : <MoreVertical size={24} />}
      </button>
    </div>
  );
};

export default ActionHub;
