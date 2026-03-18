import {
  startRegistration,
  startAuthentication,
} from '@simplewebauthn/browser';

export const createPasskey = async (options) => {
  try {
    const credential = await startRegistration(options);
    return credential;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

export const authenticateWithPasskey = async (options) => {
  try {
    const credential = await startAuthentication(options);
    return credential;
  } catch (error) {
    console.error('Authentication error:', error);
    throw error;
  }
};

// ✅ ALIAS: This fixes the "does not provide an export named verifyPasskey" error
export const verifyPasskey = authenticateWithPasskey;

export const isWebAuthnSupported = () => {
  return (
    typeof window !== 'undefined' &&
    window.PublicKeyCredential !== undefined &&
    navigator.credentials !== undefined
  );
};

export const isWebAuthnAvailable = async () => {
  if (!isWebAuthnSupported()) return false;
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch (error) {
    console.error('Error checking WebAuthn availability:', error);
    return false;
  }
};