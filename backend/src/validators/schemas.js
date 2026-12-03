import { z } from 'zod';

const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/;
const UPPERCASE_REGEX = /[A-Z]/;

export const nameSchema = z
  .string({ required_error: 'Name is required' })
  .trim()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must not exceed 60 characters');

export const emailSchema = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Please enter a valid email address')
  .max(255, 'Email must not exceed 255 characters');

export const addressSchema = z
  .string({ required_error: 'Address is required' })
  .trim()
  .min(1, 'Address is required')
  .max(400, 'Address must not exceed 400 characters');

export const passwordSchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(16, 'Password must not exceed 16 characters')
  .refine(
    (val) => UPPERCASE_REGEX.test(val),
    'Password must include at least one uppercase letter'
  )
  .refine(
    (val) => SPECIAL_CHAR_REGEX.test(val),
    'Password must include at least one special character'
  );

export const roleSchema = z.enum(['SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER']);

export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

export const updatePasswordSchema = z.object({
  currentPassword: z
    .string({ required_error: 'Current password is required' })
    .min(1, 'Current password is required'),
  newPassword: passwordSchema,
});

export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
  role: roleSchema.default('NORMAL_USER'),
});

export const createStoreSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    address: addressSchema,
    ownerId: z.string().uuid('Invalid owner ID').optional().nullable(),
    createOwnerAccount: z.boolean().optional(),
    ownerName: nameSchema.optional(),
    ownerEmail: emailSchema.optional(),
    ownerAddress: addressSchema.optional(),
    ownerPassword: passwordSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.createOwnerAccount && !data.ownerPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ownerPassword'],
        message: 'Owner password is required when creating a store owner account',
      });
    }
  });

export const ratingValueSchema = z.object({
  rating: z
    .number({
      required_error: 'Rating is required',
      invalid_type_error: 'Rating must be a number',
    })
    .int('Rating must be a whole number')
    .min(1, 'Rating must be between 1 and 5')
    .max(5, 'Rating must be between 1 and 5'),
});

export const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid identifier format'),
});

export const sortOrderSchema = z.enum(['asc', 'desc']).default('asc');
