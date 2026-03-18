import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import authRoutes from './routes/auth.js';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5002;

// Session for WebAuthn challenges
app.use(session({
  secret: process.env.SESSION_SECRET || 'rishi_m2_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, httpOnly: true, sameSite: 'lax' }
}));

// ✅ CORS FIX: Added 5175 to the allowed list
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5175'], 
  credentials: true
}));

app.use(cookieParser());
app.use(express.json());
app.use('/api/auth', authRoutes);

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/passwordless-auth';
mongoose.connect(mongoURI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Fail:', err));

app.listen(PORT, () => console.log(`🚀 Backend at http://localhost:${PORT}`));