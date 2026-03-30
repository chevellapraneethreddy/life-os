import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/lifeos';

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(MONGODB_URI);
        console.log(`\x1b[32m[Database]\x1b[0m MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`\x1b[31m[Database]\x1b[0m Error: ${error.message}`);
        // process.exit(1); 
    }
};

export default connectDB;
