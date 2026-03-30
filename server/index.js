import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './db.js';

import LifeState from './models/LifeState.js';
import Transaction from './models/Transaction.js';
import paymentRoutes from './routes/paymentRoutes.js';

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Payment Matrix Routes
app.use('/api/payment', paymentRoutes);

// Seed Initial Data if empty
const seedData = async () => {
    const count = await LifeState.countDocuments();
    if (count === 0) {
        await LifeState.create({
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
                { name: 'Morning Meditation', streak: 12, category: 'Wellness', frequency: 'daily', time: '07:00', completedDates: [] },
                { name: '09:00 Deep Work', streak: 5, category: 'Focus', frequency: 'daily', time: '09:00', completedDates: [] },
                { name: 'Evening Review', streak: 8, category: 'Strategy', frequency: 'daily', time: '21:00', completedDates: [] }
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
        });
        console.log(`\x1b[33m[Database]\x1b[0m Initial data seeded.`);
    } else {
        // Ensure existing record has all fields
        const existing = await LifeState.findOne({ userId: 'default_user' });
        if (existing && (!existing.healthLogs || existing.healthLogs.length === 0)) {
            existing.healthLogs = [
                { date: '2026-03-17', heartRate: 70, sleep: 7.2, steps: 8210, calories: 2100, hydration: 2200, mood: 'good' },
                { date: '2026-03-18', heartRate: 72, sleep: 7.5, steps: 8432, calories: 1840, hydration: 1800, mood: 'neutral' }
            ];
            existing.projects = [
                { name: 'ZeroLift Website', status: 'Active', priority: 'High', completion: 85 },
                { name: 'Neural Link API', status: 'In Progress', priority: 'Medium', completion: 45 }
            ];
            await existing.save();
            console.log(`\x1b[33m[Database]\x1b[0m Existing record updated with missing fields.`);
        }
    }
};
seedData();

// API Endpoints
app.get('/api/status', (req, res) => {
    res.json({ status: 'System Online', timestamp: new Date(), version: '1.0.0-PRO' });
});

app.get('/api/data', async (req, res) => {
    const data = await LifeState.findOne({ userId: 'default_user' });
    res.json(data);
});

app.post('/api/ai-plan', async (req, res) => {
    const suggestions = [
        "Based on your Mars Project deadline, I suggest moving Deep Work to 08:30.",
        "Your Skill Mastery is at 40%. Dedicate 2 hours today to Neural Networks.",
        "Savings rate is high! Consider diversifying your liquidity in the Vault.",
        "Habit streak for Meditation is 12 days. Don't break the orbit today."
    ];
    const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
    res.json({ suggestion });
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });
});

// --- Money Tracker / Transaction API ---

// Helper to update LifeState summary
const updateLifeFinances = async () => {
    const transactions = await Transaction.find({ userId: 'default_user' });
    const state = await LifeState.findOne({ userId: 'default_user' });
    
    if (!state) return;

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(t => {
        if (t.type === 'income') totalIncome += t.amount;
        else totalExpenses += t.amount;
    });

    const balance = totalIncome - totalExpenses;
    
    // Simple trend calculation: comparison of this month vs last month (omitted for brevity, keeping it dynamic)
    state.finances = {
        balance,
        income: totalIncome,
        expenses: totalExpenses,
        trend: state.finances.trend // Preserve manual trend or calculate if needed
    };

    await state.save();
};

app.get('/api/transactions', async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: 'default_user' }).sort({ date: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/transactions', async (req, res) => {
    try {
        const transaction = await Transaction.create({ ...req.body, userId: 'default_user' });
        await updateLifeFinances();
        res.json(transaction);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/transactions/:id', async (req, res) => {
    try {
        const transaction = await Transaction.findByIdAndUpdate(req.params.id, req.body, { new: true });
        await updateLifeFinances();
        res.json(transaction);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/transactions/:id', async (req, res) => {
    try {
        await Transaction.findByIdAndDelete(req.params.id);
        await updateLifeFinances();
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- Habit Builder CRUD API ---

const calculateStreak = (completedDates) => {
    if (!completedDates || completedDates.length === 0) return 0;
    const sorted = [...new Set(completedDates)].sort((a,b) => new Date(b).getTime() - new Date(a).getTime());
    let streak = 0;
    let current = new Date();
    current.setHours(0,0,0,0);
    
    // Check if done today or yesterday to continue streak
    let lastDate = new Date(sorted[0]);
    lastDate.setHours(0,0,0,0);
    
    const diff = (current.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24);
    if (diff > 1) return 0; // Streak broken

    for (let i = 0; i < sorted.length; i++) {
        let d = new Date(sorted[i]);
        d.setHours(0,0,0,0);
        
        let expected = new Date(current);
        expected.setDate(current.getDate() - i);
        
        // If we missed today, start checking from yesterday for the streak loop
        if (diff === 1 && i === 0) {
            // We'll skip today and expect yesterday as the first date
            expected.setDate(current.getDate() - 1);
        }

        if (d.getTime() === expected.getTime()) {
            streak++;
        } else if (d.getTime() < expected.getTime()) {
            break; // Gap found
        }
    }
    return streak;
};

app.post('/api/habits', async (req, res) => {
    try {
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (!state) return res.status(404).json({ error: 'System state not found' });
        state.habits.push(req.body);
        await state.save();
        res.json(state.habits[state.habits.length - 1]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/habits/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.habits[index]) {
            state.habits[index] = { ...state.habits[index].toObject(), ...req.body, updatedAt: new Date() };
            state.markModified('habits');
            await state.save();
            res.json(state.habits[index]);
        } else {
            res.status(404).json({ error: 'Habit not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/habits/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.habits[index]) {
            state.habits.splice(index, 1);
            await state.save();
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Habit not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.patch('/api/habits/:index/complete', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const { date, done } = req.body; // date format 'YYYY-MM-DD'
        const state = await LifeState.findOne({ userId: 'default_user' });
        
        if (state && state.habits[index]) {
            let habit = state.habits[index];
            if (done) {
                if (!habit.completedDates.includes(date)) {
                    habit.completedDates.push(date);
                }
            } else {
                habit.completedDates = habit.completedDates.filter(d => d !== date);
            }
            
            habit.streak = calculateStreak(habit.completedDates);
            habit.updatedAt = new Date();
            
            state.markModified('habits');
            await state.save();
            res.json(habit);
        } else {
            res.status(404).json({ error: 'Habit not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- Goal CRUD API ---
app.post('/api/goals', async (req, res) => {
    try {
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (!state) return res.status(404).json({ error: 'System state not found' });
        state.goals.push(req.body);
        await state.save();
        res.json(state.goals[state.goals.length - 1]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/goals/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.goals[index]) {
            state.goals[index] = { ...state.goals[index].toObject(), ...req.body };
            await state.save();
            res.json(state.goals[index]);
        } else {
            res.status(404).json({ error: 'Goal not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/goals/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.goals[index]) {
            state.goals.splice(index, 1);
            await state.save();
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Goal not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Task CRUD API ---
app.post('/api/tasks', async (req, res) => {
    try {
        const { title, time, date } = req.body;
        console.log(`[LifeOS] Deploying Task: ${title} at ${time} on ${date}`);

        if (!title || !time || !date) {
            return res.status(400).json({ error: 'Critical missing parameters: title, time, and date are required.' });
        }

        const state = await LifeState.findOne({ userId: 'default_user' });
        if (!state) return res.status(404).json({ error: 'System state not found' });
        
        state.tasks.push(req.body);
        await state.save();
        res.json(state.tasks[state.tasks.length - 1]);
    } catch (err) {
        console.error(`[LifeOS] Deployment Error: ${err.message}`);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/tasks/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.tasks[index]) {
            console.log(`[LifeOS] Reconfiguring Task Index ${index}: ${req.body.title}`);
            state.tasks[index] = { ...state.tasks[index].toObject(), ...req.body };
            state.markModified('tasks');
            await state.save();
            res.json(state.tasks[index]);
        } else {
            res.status(404).json({ error: 'Task not found in Matrix.' });
        }
    } catch (err) {
        console.error(`[LifeOS] Reconfiguration Error: ${err.message}`);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/skills', async (req, res) => {
    try {
        const { name, category, progress } = req.body;
        console.log(`[LifeOS] Initializing Skill: ${name} in ${category} (${progress}%)`);

        if (!name || !category) {
            return res.status(400).json({ error: 'Critical missing parameters: name and category are required.' });
        }

        const state = await LifeState.findOne({ userId: 'default_user' });
        if (!state) return res.status(404).json({ error: 'System state not found' });
        
        state.skills.push(req.body);
        await state.save();
        res.json(state.skills[state.skills.length - 1]);
    } catch (err) {
        console.error(`[LifeOS] Skill Initialization Error: ${err.message}`);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/skills/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.skills[index]) {
            const { name, progress } = req.body;
            console.log(`[LifeOS] Calibrating Skill Index ${index}: ${name} to ${progress}%`);
            
            state.skills[index] = { ...state.skills[index].toObject(), ...req.body, lastUpdated: new Date() };
            state.markModified('skills');
            await state.save();
            res.json(state.skills[index]);
        } else {
            res.status(404).json({ error: 'Skill not found in Neural Matrix.' });
        }
    } catch (err) {
        console.error(`[LifeOS] Calibration Error: ${err.message}`);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/skills/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.skills[index]) {
            state.skills.splice(index, 1);
            await state.save();
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Skill not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/tasks/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.tasks[index]) {
            state.tasks.splice(index, 1);
            await state.save();
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Task not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// --- Project CRUD API ---
app.post('/api/projects', async (req, res) => {
    try {
        const { name, progress, deadline } = req.body;
        console.log(`[LifeOS] Initiating Project: ${name} (${progress}%) due ${deadline}`);

        if (!name) {
            return res.status(400).json({ error: 'Project Title is required.' });
        }

        const state = await LifeState.findOne({ userId: 'default_user' });
        if (!state) return res.status(404).json({ error: 'System state not found' });
        
        state.projects.push({ ...req.body, progress: Number(progress) || 0 });
        await state.save();
        res.json(state.projects[state.projects.length - 1]);
    } catch (err) {
        console.error(`[LifeOS] Project Initiation Error: ${err.message}`);
        res.status(500).json({ error: err.message });
    }
});

app.put('/api/projects/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.projects[index]) {
            console.log(`[LifeOS] Reconfiguring Project Index ${index}: ${req.body.name}`);
            
            state.projects[index] = { ...state.projects[index].toObject(), ...req.body, progress: Number(req.body.progress) || 0, lastUpdated: new Date() };
            state.markModified('projects');
            await state.save();
            res.json(state.projects[index]);
        } else {
            res.status(404).json({ error: 'Project not found in Nexus.' });
        }
    } catch (err) {
        console.error(`[LifeOS] Project Reconfiguration Error: ${err.message}`);
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/projects/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.projects[index]) {
            state.projects.splice(index, 1);
            await state.save();
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Project not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- Health Log CRUD API ---
app.post('/api/health', async (req, res) => {
    try {
        const { date, steps, heartRate, sleep, mood } = req.body;
        console.log(`[LifeOS] Logging Biometrics for ${date}: ${steps} steps, ${heartRate} bpm`);

        if (!date || mood === undefined) {
            return res.status(400).json({ error: 'Archive failure: Capture Date and Emotional State are mandatory.' });
        }

        const state = await LifeState.findOne({ userId: 'default_user' });
        if (!state) return res.status(404).json({ error: 'System State Compromised: Neural link failed.' });
        
        // Push with explicit numeric types to be safe
        const logEntry = {
            ...req.body,
            steps: Number(steps) || 0,
            heartRate: Number(heartRate) || 0,
            sleep: Number(sleep) || 0,
            calories: Number(req.body.calories) || 0,
            hydration: Number(req.body.hydration) || 0
        };

        state.healthLogs.push(logEntry);
        state.markModified('healthLogs');
        await state.save();
        res.json(state.healthLogs[state.healthLogs.length - 1]);
    } catch (err) {
        console.error(`[LifeOS] Biometric Archival Error: ${err.message}`);
        res.status(500).json({ error: `System Archival Fault: ${err.message}` });
    }
});

app.put('/api/health/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        
        if (state && state.healthLogs[index]) {
            console.log(`[LifeOS] Recalibrating Biometrics for Index ${index}`);
            
            const updates = {
                ...req.body,
                steps: Number(req.body.steps) || 0,
                heartRate: Number(req.body.heartRate) || 0,
                sleep: Number(req.body.sleep) || 0,
                calories: Number(req.body.calories) || 0,
                hydration: Number(req.body.hydration) || 0
            };

            state.healthLogs[index] = { ...state.healthLogs[index].toObject(), ...updates };
            state.markModified('healthLogs');
            await state.save();
            res.json(state.healthLogs[index]);
        } else {
            res.status(404).json({ error: 'Archive discrepancy: Record not found in Neural Archive.' });
        }
    } catch (err) {
        console.error(`[LifeOS] Recalibration Error: ${err.message}`);
        res.status(500).json({ error: `System Recalibration Fault: ${err.message}` });
    }
});

app.delete('/api/health/:index', async (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const state = await LifeState.findOne({ userId: 'default_user' });
        if (state && state.healthLogs[index]) {
            state.healthLogs.splice(index, 1);
            await state.save();
            res.json({ success: true });
        } else {
            res.status(404).json({ error: 'Log not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/chat', async (req, res) => {
    const { message } = req.body;
    const lowerMsg = message.toLowerCase();
    const lifeState = await LifeState.findOne({ userId: 'default_user' });
    
    let reply = "Processing your query... I'll need more data to provide a precise optimization path.";
    
    if (lowerMsg.includes('goal') || lowerMsg.includes('project')) {
        reply = `Current scan shows "Project Mars" at 75%. I recommend prioritizing the Neural Architecture subsystem today.`;
    } else if (lowerMsg.includes('money') || lowerMsg.includes('finance') || lowerMsg.includes('expense')) {
        reply = `Financial matrix is stable. Your current liquidity is ${lifeState?.finances?.balance || 0} Credits. Savings rate is optimal at 22%.`;
    } else if (lowerMsg.includes('habit') || lowerMsg.includes('health')) {
        reply = `Biometric scan complete. Heart rate is 72 BPM. You should initiate "Morning Meditation" to maintain your 12-day streak.`;
    } else if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) {
        reply = "Greetings. LifeOS Intelligence Core is at your service. Systems are nominal.";
    }

    res.json({ reply });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
