import {
  startRegistration,
  startAuthentication,
} from '@simplewebauthn/browser';

export const createPasskey = async (options: any) => {
  try {
    const credential = await startRegistration(options);
    return credential;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

export const authenticateWithPasskey = async (options: any) => {
  try {
    const credential = await startAuthentication(options);
    return credential;
  } catch (error) {
    console.error('Authentication error:', error);
    throw error;
  }
};

export const isWebAuthnSupported = () => {
  return (
    typeof window !== 'undefined' &&
    window.PublicKeyCredential !== undefined &&
    navigator.credentials !== undefined
  );
};

export const isWebAuthnAvailable = async () => {
  if (!isWebAuthnSupported()) {
    return false;
  }

  try {
    const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    return available;
  } catch (error) {
    console.error('Error checking WebAuthn availability:', error);
    return false;
  }
};

export const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};