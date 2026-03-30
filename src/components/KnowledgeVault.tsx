import React from 'react';
import ModuleCard from './ModuleCard';
import { Database, Search, FileText, ChevronRight, Hash } from 'lucide-react';
import { useLifeData } from '../hooks/useLifeData';

const KnowledgeVault: React.FC = () => {
    const { data, loading } = useLifeData();

    if (loading || !data) return <ModuleCard icon={Database} title="Knowledge Vault" id="knowledge-vault">Accessing Neural Archives...</ModuleCard>;

    const notes = [
        { title: 'Neural Interlink Protocol', tags: ['System', 'Specs'], date: '2h ago' },
        { title: 'Zero-G Habit Loops', tags: ['Research'], date: '5h ago' },
        { title: 'Liquidity Optimization', tags: ['Finance'], date: '1d ago' }
    ];

    return (
        <ModuleCard icon={Database} title="Knowledge Vault" id="knowledge-vault">
            <div className="search-bar" style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '1rem', 
                background: 'rgba(255, 255, 255, 0.05)', 
                padding: '1rem 1.5rem', 
                borderRadius: '16px', 
                border: '1px solid var(--glass-border)',
                marginBottom: '2rem'
            }}>
                <Search size={18} style={{ color: 'var(--text-secondary)' }} />
                <input 
                    type="text" 
                    placeholder="Search neural archives..." 
                    style={{ background: 'transparent', border: 'none', color: 'white', outline: 'none', width: '100%', fontSize: '1rem' }} 
                />
            </div>

            <div className="recent-notes" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {notes.map((note, i) => (
                    <div key={i} className="vault-item" style={{ 
                        background: 'rgba(255, 255, 255, 0.02)', 
                        padding: '1.2rem', 
                        borderRadius: '16px', 
                        border: '1px solid transparent',
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                        position: 'relative'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.8rem' }}>
                            <FileText size={16} style={{ color: 'var(--primary-glow)' }} />
                            <span style={{ fontWeight: 600, fontSize: '1rem' }}>{note.title}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '0.8rem' }}>
                                {note.tags.map(tag => (
                                    <span key={tag} style={{ 
                                        fontSize: '0.7rem', 
                                        color: 'var(--primary-glow)', 
                                        background: 'rgba(124, 58, 237, 0.1)', 
                                        padding: '0.2rem 0.6rem', 
                                        borderRadius: '6px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.2rem'
                                    }}>
                                        <Hash size={10} /> {tag}
                                    </span>
                                ))}
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{note.date}</span>
                        </div>
                        <ChevronRight className="arrow" size={16} style={{ position: 'absolute', right: '1.2rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.3 }} />
                    </div>
                ))}
            </div>
            <button className="add-btn">ARCHIVE NEW DATA</button>
        </ModuleCard>
    );
};

export default KnowledgeVault;
