import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const fieldErrors = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || '_form';
      if (!fieldErrors[key]) fieldErrors[key] = [];
      fieldErrors[key].push(issue.message);
    }
    const firstMessage = err.issues[0]?.message || 'Validation failed';
    res.status(400).json({
      error: firstMessage,
      details: fieldErrors,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  if (err?.code === '23505') {
    const constraint = err.constraint || '';
    const message = constraint.includes('email')
      ? 'An account or store with this email already exists'
      : 'A duplicate record already exists';
    res.status(409).json({ error: message });
    return;
  }

  if (err?.code === '23503') {
    res.status(400).json({ error: 'Referenced record does not exist' });
    return;
  }

  if (err?.code === '23514') {
    res.status(400).json({ error: 'Data violates database constraints' });
    return;
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
}
