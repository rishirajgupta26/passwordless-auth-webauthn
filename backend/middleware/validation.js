import { AppError } from './errorHandler.js';

export const validateRegisterInput = (req, res, next) => {
  const { username, email, displayName } = req.body;

  // Validate username
  if (!username || typeof username !== 'string') {
    throw new AppError('Username is required and must be a string', 400);
  }

  if (username.length < 3 || username.length > 50) {
    throw new AppError('Username must be between 3 and 50 characters', 400);
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    throw new AppError('Username can only contain letters, numbers, hyphens, and underscores', 400);
  }

  // Validate email
  if (!email || typeof email !== 'string') {
    throw new AppError('Email is required and must be a string', 400);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new AppError('Invalid email format', 400);
  }

  if (email.length > 100) {
    throw new AppError('Email is too long', 400);
  }

  // Validate displayName if provided
  if (displayName && typeof displayName !== 'string') {
    throw new AppError('Display name must be a string', 400);
  }

  if (displayName && displayName.length > 100) {
    throw new AppError('Display name is too long', 400);
  }

  next();
};

export const validateAuthInput = (req, res, next) => {
  const { username } = req.body;

  if (!username || typeof username !== 'string') {
    throw new AppError('Username is required', 400);
  }

  if (username.length < 3 || username.length > 50) {
    throw new AppError('Invalid username', 400);
  }

  next();
};

export const validateCredentialInput = (req, res, next) => {
  const { userId, credential, deviceName } = req.body;

  if (!userId) {
    throw new AppError('User ID is required', 400);
  }

  if (!credential || typeof credential !== 'object') {
    throw new AppError('Invalid credential format', 400);
  }

  if (deviceName && typeof deviceName !== 'string') {
    throw new AppError('Device name must be a string', 400);
  }

  if (deviceName && deviceName.length > 100) {
    throw new AppError('Device name is too long', 400);
  }

  next();
};

export const validateMongoId = (req, res, next) => {
  const { id } = req.params;

  if (!id || id.length !== 24) {
    throw new AppError('Invalid ID format', 400);
  }

  next();
};
