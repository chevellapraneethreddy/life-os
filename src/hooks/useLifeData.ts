import { useState, useEffect } from 'react';

export const useLifeData = () => {
    const API_BASE = 'http://localhost:5000/api';
    const ERROR_MESSAGE = `Neural Link Failed: Verify connection ${API_BASE}/health`;

    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fallbackData = {
        goals: [
            { title: 'Project Mars', category: 'career', progress: 75, targetValue: 100, currentValue: 75, deadline: '2026-12-31', description: 'Establish base on Red Planet.', status: 'active', color: '#00f2ff' },
            { title: 'Skill Mastery', category: 'skills', progress: 40, targetValue: 100, currentValue: 40, deadline: '2026-06-30', description: 'Master AI Engineering.', status: 'active', color: '#7000ff' }
        ],
        tasks: [
            { time: '09:00', title: 'Deep Work: Neural Architecture', category: 'focus', status: 'pending', notes: 'Complete core brain architecture', date: new Date().toISOString().split('T')[0] },
            { time: '13:30', title: 'AI Strategy Sync', category: 'meeting', status: 'pending', notes: 'Team sync about Q3 goals', date: new Date().toISOString().split('T')[0] },
            { time: '16:00', title: 'Skill Lab: Web3 Integration', category: 'learn', status: 'pending', notes: 'Mastering blockchain basics', date: new Date().toISOString().split('T')[0] }
        ],
        habits: [
            { name: 'Morning Meditation', category: 'Wellness', streak: 12, completedDates: [new Date().toISOString().split('T')[0]], time: '07:00', frequency: 'daily' },
            { name: '09:00 Deep Work', category: 'Focus', streak: 5, completedDates: [new Date().toISOString().split('T')[0]], time: '09:00', frequency: 'daily' },
            { name: 'Evening Review', category: 'Strategy', streak: 8, completedDates: [], time: '21:00', frequency: 'daily' }
        ],
        skills: [
            { name: 'Quantum Physics', category: 'Science', level: 'Intermediate', progress: 65, icon: '⚛️', notes: 'Studying entanglement.' },
            { name: 'Neural Networks', category: 'Tech', level: 'Advanced', progress: 88, icon: '🧠', notes: 'Mastering transformers.' },
            { name: 'Web Dev', category: 'Tech', level: 'Beginner', progress: 25, icon: '💻', notes: 'Learning React.' }
        ],
        finances: {
            balance: 12450.00,
            income: 4200.00,
            expenses: 1850.00,
            trend: 5.2
        },
        healthLogs: [
            { date: '2026-03-17', heartRate: 70, sleep: 7.2, steps: 8210, calories: 2100, hydration: 2200, mood: 'good', notes: 'Solid recovery.' },
            { date: '2026-03-18', heartRate: 72, sleep: 7.5, steps: 8432, calories: 1840, hydration: 1800, mood: 'neutral', notes: 'Stable baseline.' }
        ],
        projects: [
            { name: 'ZeroLift Website', description: 'Redesigning the core user interface.', status: 'active', priority: 'high', progress: 85, deadline: '2026-04-15' },
            { name: 'Neural Link API', description: 'Building the next-gen neural interface.', status: 'active', priority: 'critical', progress: 45, deadline: '2026-06-01' },
            { name: 'Data Vault', description: 'Expanding encrypted storage capacity.', status: 'on-hold', priority: 'medium', progress: 20, deadline: '2026-05-10' }
        ]
    };

    const [transactions, setTransactions] = useState<any[]>([]);

    const fetchData = async () => {
        try {
            const response = await fetch(`${API_BASE}/data`);
            if (!response.ok) throw new Error('Failed to fetch system data');
            const result = await response.json();
            setData(result || fallbackData);
            fetchTransactions();
        } catch (err: any) {
            setError(ERROR_MESSAGE);
            setData(fallbackData);
        } finally {
            setLoading(false);
        }
    };

    const fetchTransactions = async () => {
        try {
            const response = await fetch(`${API_BASE}/transactions`);
            if (response.ok) {
                const result = await response.json();
                setTransactions(result);
            }
        } catch (err) {
            console.error('Failed to fetch transactions');
            setError(ERROR_MESSAGE);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const refreshData = () => fetchData();

    const addTransaction = async (transaction: any) => {
        try {
            const response = await fetch(`${API_BASE}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            });
            if (response.ok) {
                const result = await response.json();
                await fetchTransactions();
                await refreshData();
                return { success: true, data: result };
            }
            const errorData = await response.json();
            return { success: false, error: errorData.error || 'Server rejected transaction entry.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const deleteTransaction = async (id: string) => {
        try {
            const response = await fetch(`${API_BASE}/transactions/${id}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await fetchTransactions();
                await refreshData();
                return { success: true };
            }
            return { success: false, error: 'Authorization error or ID discrepancy.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const updateTransaction = async (id: string, updates: any) => {
        try {
            const response = await fetch(`${API_BASE}/transactions/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            if (response.ok) {
                const result = await response.json();
                await fetchTransactions();
                await refreshData();
                return { success: true, data: result };
            }
            const errorData = await response.json();
            return { success: false, error: errorData.error || 'Configuration update failed on server.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const addHabit = async (habit: any) => {
        try {
            const response = await fetch(`${API_BASE}/habits`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(habit)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const error = await response.json();
            return { success: false, error: error.error || 'Failed to initialize habit orbit.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const updateHabit = async (index: number, updates: any) => {
        try {
            const response = await fetch(`${API_BASE}/habits/${index}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const error = await response.json();
            return { success: false, error: error.error || 'Failed to recalibrate habit.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const deleteHabit = async (index: number) => {
        try {
            const response = await fetch(`${API_BASE}/habits/${index}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            return { success: false, error: 'Failed to eject habit.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const toggleHabitCompletion = async (index: number, date: string, done: boolean) => {
        try {
            const response = await fetch(`${API_BASE}/habits/${index}/complete`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ date, done })
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const error = await response.json();
            return { success: false, error: error.error || 'Failed to toggle completion.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const addGoal = async (goal: any) => {
        try {
            const response = await fetch(`${API_BASE}/goals`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(goal)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            return { success: false, error: 'Failed to add mission parameter.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const updateGoal = async (index: number, updates: any) => {
        try {
            const response = await fetch(`${API_BASE}/goals/${index}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            return { success: false, error: 'Failed to update mission parameter.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const deleteGoal = async (index: number) => {
        try {
            const response = await fetch(`${API_BASE}/goals/${index}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            return { success: false, error: 'Failed to eject goal.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const addTask = async (task: any) => {
        try {
            const response = await fetch(`${API_BASE}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(task)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const errorData = await response.json().catch(() => ({}));
            return { success: false, error: errorData.error || 'Failed to deploy mission task.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const updateTask = async (index: number, updates: any) => {
        try {
            const response = await fetch(`${API_BASE}/tasks/${index}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const errorData = await response.json().catch(() => ({}));
            return { success: false, error: errorData.error || 'Failed to update mission task.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const deleteTask = async (index: number) => {
        try {
            const response = await fetch(`${API_BASE}/tasks/${index}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const errorData = await response.json().catch(() => ({}));
            return { success: false, error: errorData.error || 'Failed to eject task.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const addSkill = async (skill: any) => {
        try {
            const response = await fetch(`${API_BASE}/skills`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(skill)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const errorData = await response.json().catch(() => ({}));
            return { success: false, error: errorData.error || 'Failed to initialize neural skill.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const updateSkill = async (index: number, updates: any) => {
        try {
            const response = await fetch(`${API_BASE}/skills/${index}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const errorData = await response.json().catch(() => ({}));
            return { success: false, error: errorData.error || 'Failed to update neural skill.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const deleteSkill = async (index: number) => {
        try {
            const response = await fetch(`${API_BASE}/skills/${index}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const errorData = await response.json().catch(() => ({}));
            return { success: false, error: errorData.error || 'Failed to eject skill.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const addProject = async (project: any) => {
        try {
            const response = await fetch(`${API_BASE}/projects`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(project)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const errorData = await response.json().catch(() => ({}));
            return { success: false, error: errorData.error || 'Failed to initialize project nexus.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const updateProject = async (index: number, updates: any) => {
        try {
            const response = await fetch(`${API_BASE}/projects/${index}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const errorData = await response.json().catch(() => ({}));
            return { success: false, error: errorData.error || 'Failed to update project nexus.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const deleteProject = async (index: number) => {
        try {
            const response = await fetch(`${API_BASE}/projects/${index}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            const errorData = await response.json().catch(() => ({}));
            return { success: false, error: errorData.error || 'Failed to eject project.' };
        } catch (err) {
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const addHealthLog = async (log: any) => {
        try {
            const response = await fetch(`${API_BASE}/health`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(log)
            });
            const result = await response.json().catch(() => ({}));
            if (response.ok) {
                await refreshData();
                return { success: true, data: result };
            }
            return { success: false, error: result.error || 'The neural server rejected this biometric archive.' };
        } catch (err: any) {
            console.error('Health log addition failed:', err);
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const updateHealthLog = async (index: number, updates: any) => {
        try {
            const response = await fetch(`${API_BASE}/health/${index}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            });
            const result = await response.json().catch(() => ({}));
            if (response.ok) {
                await refreshData();
                return { success: true, data: result };
            }
            return { success: false, error: result.error || 'Could not recalibrate biometric record.' };
        } catch (err: any) {
            console.error('Health log update failed:', err);
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const deleteHealthLog = async (index: number) => {
        try {
            const response = await fetch(`${API_BASE}/health/${index}`, {
                method: 'DELETE'
            });
            const result = await response.json().catch(() => ({}));
            if (response.ok) {
                await refreshData();
                return { success: true };
            }
            return { success: false, error: result.error || 'Failed to delete record from archive.' };
        } catch (err: any) {
            console.error('Health log deletion failed:', err);
            return { success: false, error: ERROR_MESSAGE };
        }
    };

    const getAISuggestion = async () => {
        try {
            const response = await fetch(`${API_BASE}/ai-plan`, { method: 'POST' });
            const result = await response.json();
            return result.suggestion;
        } catch (err) {
            return "Intelligence scan complete. Optimize Project Mars architecture by 14:00 today.";
        }
    };

    return { 
        data, 
        loading, 
        error, 
        transactions,
        addTransaction, 
        deleteTransaction, 
        updateTransaction,
        addGoal,
        updateGoal,
        deleteGoal,
        addTask,
        updateTask,
        deleteTask,
        addSkill,
        updateSkill,
        deleteSkill,
        addProject,
        updateProject,
        deleteProject,
        addHealthLog,
        updateHealthLog,
        deleteHealthLog,
        getAISuggestion, 
        addHabit,
        updateHabit,
        deleteHabit,
        toggleHabitCompletion,
        refreshData 
    };
};
