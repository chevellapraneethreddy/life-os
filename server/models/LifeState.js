import mongoose from 'mongoose';

const LifeStateSchema = new mongoose.Schema({
    userId: { type: String, default: 'default_user' },
    goals: [{
        title: String,
        category: String,
        progress: { type: Number, default: 0 },
        targetValue: Number,
        currentValue: { type: Number, default: 0 },
        deadline: String,
        description: String,
        status: { type: String, enum: ['active', 'completed', 'failed'], default: 'active' },
        color: String
    }],
    tasks: [{
        time: { type: String },
        title: { type: String },
        category: { type: String },
        status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
        notes: { type: String, default: '' },
        date: { type: String, default: () => new Date().toISOString().split('T')[0] }
    }],
    habits: [{
        name: { type: String, required: true },
        category: { type: String, default: 'General' },
        frequency: { type: String, enum: ['daily', 'weekly', 'custom'], default: 'daily' },
        time: String,
        notes: String,
        streak: { type: Number, default: 0 },
        completedDates: [{ type: String }], // Array of 'YYYY-MM-DD'
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now }
    }],
    skills: [{
        name: String,
        category: { type: String, default: 'Uncategorized' },
        level: { type: String, default: 'Beginner' },
        progress: { type: Number, default: 0 },
        targetLevel: String,
        notes: String,
        icon: String,
        lastUpdated: { type: Date, default: Date.now }
    }],
    finances: {
        balance: Number,
        income: Number,
        expenses: Number,
        trend: Number
    },
    healthLogs: [{
        date: { type: String, default: () => new Date().toISOString().split('T')[0] },
        heartRate: { type: Number, default: 72 },
        sleep: { type: Number, default: 8 },
        steps: { type: Number, default: 0 },
        calories: { type: Number, default: 0 },
        hydration: { type: Number, default: 0 }, // in mL
        mood: { type: String, enum: ['excellent', 'good', 'neutral', 'low', 'stressed'], default: 'neutral' },
        notes: { type: String, default: '' }
    }],
    projects: [{
        name: String,
        description: { type: String, default: '' },
        status: { type: String, enum: ['active', 'completed', 'overdue', 'on-hold'], default: 'active' },
        priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
        deadline: { type: String },
        progress: { type: Number, default: 0 },
        notes: { type: String, default: '' },
        lastUpdated: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

const LifeState = mongoose.model('LifeState', LifeStateSchema);

export default LifeState;
