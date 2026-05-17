import { z } from 'zod';

export const createUserSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters')
    .trim(),

  email: z
    .string()
    .email('Must be a valid email address')
    .toLowerCase(),

  role: z.enum(['admin', 'user', 'moderator']).default('user'),
});

export const updateUserSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be at most 100 characters')
      .trim()
      .optional(),

    email: z
      .string()
      .email('Must be a valid email address')
      .toLowerCase()
      .optional(),

    role: z.enum(['admin', 'user', 'moderator']).optional(),

    status: z.enum(['active', 'inactive', 'suspended']).optional(),
  })
  .refine(
    (obj) => Object.keys(obj).length > 0,
    { message: 'At least one field must be provided for update' },
  );

export const userQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sort: z.enum(['name', 'email', 'createdAt', 'updatedAt']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  role: z.enum(['admin', 'user', 'moderator']).optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  q: z.string().trim().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UserQueryInput = z.infer<typeof userQuerySchema>;
