import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../db/index.js';
import {
  BadRequestError,
  ConflictError,
  UnauthorizedError,
} from '../utils/errors.js';

const SALT_ROUNDS = 10;

function signToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    email: user.email,
  };
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export async function signupNormalUser(input) {
  const existing = await query(
    'SELECT id FROM users WHERE LOWER(email) = LOWER($1)',
    [input.email]
  );
  if (existing.rows.length > 0) {
    throw new ConflictError('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const result = await query(
    `INSERT INTO users (name, email, password_hash, address, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, address, role`,
    [input.name, input.email, passwordHash, input.address, 'NORMAL_USER']
  );

  const user = result.rows[0];
  return { token: signToken(user), user };
}

export async function loginUser(input) {
  const result = await query(
    `SELECT id, name, email, address, role, password_hash
     FROM users
     WHERE LOWER(email) = LOWER($1)`,
    [input.email]
  );

  const record = result.rows[0];
  if (!record) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const isMatch = await bcrypt.compare(input.password, record.password_hash);
  if (!isMatch) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const user = {
    id: record.id,
    name: record.name,
    email: record.email,
    address: record.address,
    role: record.role,
  };

  return { token: signToken(user), user };
}

export async function updateUserPassword(userId, input) {
  const result = await query(
    'SELECT password_hash FROM users WHERE id = $1',
    [userId]
  );

  const record = result.rows[0];
  if (!record) {
    throw new UnauthorizedError('User not found');
  }

  const isCurrentValid = await bcrypt.compare(
    input.currentPassword,
    record.password_hash
  );
  if (!isCurrentValid) {
    throw new BadRequestError('Current password is incorrect');
  }

  const newHash = await bcrypt.hash(input.newPassword, SALT_ROUNDS);
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [
    newHash,
    userId,
  ]);
}
