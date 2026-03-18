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

export const isWebAuthnSupported = () => {
  return (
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

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
