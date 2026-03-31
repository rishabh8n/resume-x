import { z } from 'zod';

export const projectSchema = z.object({
  name: z
    .string()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be less than 100 characters'),
  description: z
    .string()
    .max(2000, 'Project description must be less than 2000 characters')
    .optional(),
  link: z.url('Invalid URL').optional().or(z.literal('')),
  technologies: z.array(z.string().max(50)).optional(),
  startDate: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Start date must be in YYYY-MM format')
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'End date must be in YYYY-MM format')
    .optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export const projectBulkSchema = z.object({
  projects: z.array(projectSchema).max(100),
});

export type ProjectBulkInput = z.infer<typeof projectBulkSchema>;
