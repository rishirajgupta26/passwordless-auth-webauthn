import {
  generateRegistrationOptions as swGenerateRegistrationOptions,
  verifyRegistrationResponse as swVerifyRegistrationResponse,
  generateAuthenticationOptions as swGenerateAuthenticationOptions,
  verifyAuthenticationResponse as swVerifyAuthenticationResponse,
} from '@simplewebauthn/server';

const RP_ID = process.env.RP_ID || 'localhost';
const ORIGIN = process.env.ORIGIN || 'http://localhost:5174';

export const generateRegistrationOptions = async ({ user }) => {
  // simplewebauthn now requires a binary (Buffer/Uint8Array) userID.
  let userID;
  if (typeof user.id === 'string') {
    // If it's a 24-char hex Mongo ObjectId, convert from hex to Buffer. Otherwise fall back to UTF-8 bytes.
    if (/^[0-9a-fA-F]{24}$/.test(user.id)) {
      userID = new Uint8Array(Buffer.from(user.id, 'hex'));
    } else {
      userID = new Uint8Array(Buffer.from(String(user.id), 'utf8'));
    }
  } else {
    userID = user.id;
  }

  console.log('[webauthn] generateRegistrationOptions user.id type:', typeof user.id);
  console.log('[webauthn] converted userID is Uint8Array?', userID instanceof Uint8Array);

  return swGenerateRegistrationOptions({
    rpName: 'Example App',
    rpID: RP_ID,
    userID,
    userName: user.name,
    userDisplayName: user.displayName,
    attestationType: 'none',
    authenticatorSelection: {
      residentKey: 'preferred',
      userVerification: 'preferred',
    },
  });
};

export const verifyRegistrationResponse = async ({ response, expectedChallenge }) => {
  try {
    const verification = await swVerifyRegistrationResponse({
      response,
      expectedChallenge,
      rpID: RP_ID,
      origin: ORIGIN,
    });
    return verification;
  } catch (err) {
    console.error('Registration verification error:', err);
    throw err;
  }
};

export const generateAuthenticationOptions = async ({ allowCredentials = [] } = {}) => {
  // Ensure allowCredentials ids are Buffers (simplewebauthn expects binary ids)
  const normalized = (allowCredentials || []).map((c) => {
    const id = c.id;
    if (typeof id === 'string') {
      // assume stored as base64url
      return { ...c, id: Buffer.from(id, 'base64url') };
    }
    return c;
  });

  return swGenerateAuthenticationOptions({
    rpID: RP_ID,
    allowCredentials: normalized,
    userVerification: 'preferred',
  });
};

export const verifyAuthenticationResponse = async ({ response, expectedChallenge }) => {
  try {
    const verification = await swVerifyAuthenticationResponse({
      response,
      expectedChallenge,
      rpID: RP_ID,
      origin: ORIGIN,
    });
    return verification;
  } catch (err) {
    console.error('Authentication verification error:', err);
    throw err;
  }
};

export const convertChallenge = (challenge) => {
  if (typeof challenge === 'string') {
    return Buffer.from(challenge, 'base64url');
  }
  return challenge;
};

export const convertCredentialPublicKey = (publicKey) => {
  if (typeof publicKey === 'string') {
    return Buffer.from(publicKey, 'base64url');
  }
  return publicKey;
};
