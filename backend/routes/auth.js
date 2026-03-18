import express from 'express';
import { 
  generateRegistrationOptions, 
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse 
} from '@simplewebauthn/server';
import jwt from 'jsonwebtoken';
import { authenticateToken } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// ✅ SECRET: Middleware ke saath sync hona chahiye
const JWT_SECRET = process.env.JWT_SECRET || 'rishi_m2_secret_key';

// --- 1. REGISTRATION START ---
router.post('/register/start', async (req, res) => {
  try {
    const { username, email, displayName } = req.body;
    
    let user = await User.findOne({ username });
    if (user) return res.status(400).json({ error: 'User already exists' });

    user = new User({ 
      username, 
      email, 
      displayName: displayName || username 
    });

    const options = await generateRegistrationOptions({
      rpName: 'Rishi Passkey App',
      rpID: 'localhost',
      userID: Buffer.from(user._id.toString()), 
      userName: user.username,
      userDisplayName: user.displayName,
      attestationType: 'none',
      authenticatorSelection: {
        residentKey: 'required',
        userVerification: 'preferred',
      },
    });

    user.currentChallenge = options.challenge;
    await user.save();
    
    res.json({ ...options, userId: user._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 2. REGISTRATION COMPLETE ---
router.post('/register/complete', async (req, res) => {
  try {
    const { userId, credential } = req.body;
    const user = await User.findById(userId);

    if (!user || !user.currentChallenge) {
      return res.status(400).json({ error: 'Session expired' });
    }

    const verification = await verifyRegistrationResponse({
      response: credential,
      expectedChallenge: user.currentChallenge,
      expectedOrigin: ['http://localhost:5173', 'http://localhost:5175', 'http://localhost:3000'],
      expectedRPID: 'localhost',
    });

    if (verification.verified) {
      const { registrationInfo } = verification;
      user.credentials.push({
        credentialID: registrationInfo.credentialID,
        publicKey: Buffer.from(registrationInfo.credentialPublicKey),
        counter: registrationInfo.counter,
        transports: credential.response.transports || [],
      });
      user.currentChallenge = undefined;
      await user.save();
      return res.json({ success: true });
    }
    res.status(400).json({ error: 'Verification failed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 3. LOGIN START ---
router.post('/login/start', async (req, res) => {
  try {
    const { username } = req.body;
    const user = await User.findOne({ username: username.trim() });
    
    if (!user || user.credentials.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const options = await generateAuthenticationOptions({
      rpID: 'localhost',
      allowCredentials: user.credentials.map(cred => ({
        id: cred.credentialID,
        type: 'public-key',
      })),
      userVerification: 'preferred',
    });

    user.currentChallenge = options.challenge;
    await user.save();
    res.json(options);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 4. LOGIN COMPLETE ---
router.post('/login/complete', async (req, res) => {
  try {
    const { username, credential } = req.body;
    const user = await User.findOne({ username });

    if (!user || !user.currentChallenge) {
      return res.status(400).json({ error: 'User session not found' });
    }

    const dbCredential = user.credentials.find(c => c.credentialID === credential.id);
    if (!dbCredential) return res.status(404).json({ error: 'Key mismatch' });

    const verification = await verifyAuthenticationResponse({
      response: credential,
      expectedChallenge: user.currentChallenge,
      expectedOrigin: ['http://localhost:5173', 'http://localhost:5175', 'http://localhost:3000'],
      expectedRPID: 'localhost',
      authenticator: {
        credentialID: dbCredential.credentialID,
        credentialPublicKey: Buffer.from(dbCredential.publicKey),
        counter: dbCredential.counter,
      },
    });

    if (verification.verified) {
      dbCredential.counter = verification.authenticationInfo.newCounter;
      user.currentChallenge = undefined; 
      await user.save();
      
      const token = jwt.sign(
        { id: user._id, username: user.username }, 
        JWT_SECRET, 
        { expiresIn: '24h' }
      );
      
      return res.json({ 
        success: true, 
        user: { id: user._id, username: user.username, displayName: user.displayName, email: user.email },
        token 
      });
    }
    res.status(400).json({ error: 'Login failed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 5. GET USER PROFILE ---
router.get('/user', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-credentials -currentChallenge');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 6. GET PASSKEYS ---
router.get('/credentials', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const credentials = user.credentials.map((cred, index) => ({
      id: cred.credentialID,
      deviceName: `Passkey ${index + 1} (M2 MacBook)`,
      createdAt: cred._id.getTimestamp(),
      transports: cred.transports
    }));
    res.json({ credentials });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;