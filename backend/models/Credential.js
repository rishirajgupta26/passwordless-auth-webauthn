import mongoose from 'mongoose';

const credentialSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    credentialID: {
      type: String,
      required: true,
      unique: true,
    },
    publicKey: {
      type: String,
      required: true,
    },
    counter: {
      type: Number,
      required: true,
      default: 0,
    },
    transports: [String],
    deviceName: {
      type: String,
      default: 'My Device',
    },
    aaguid: {
      type: String,
      default: '',
    },
    credentialPublicKey: {
      type: Buffer,
      required: true,
    },
    signCount: {
      type: Number,
      required: true,
      default: 0,
    },
    backedUp: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Credential', credentialSchema);
