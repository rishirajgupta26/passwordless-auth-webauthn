import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  displayName: { type: String, required: true },
  currentChallenge: { type: String },
  credentials: [{
    credentialID: { type: String },
    publicKey: { type: Buffer, required: true }, 
    counter: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    transports: [String]
  }]
});

export default mongoose.model('User', userSchema);