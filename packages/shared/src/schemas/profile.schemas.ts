import { z } from 'zod';

export const profileSchema = z.object({
  firstName: z
    .string()
    .min(1, 'First name is required')
    .max(50, 'First name must be less than 50 characters'),
  lastName: z
    .string()
    .min(1, 'Last name is required')
    .max(50, 'Last name must be less than 50 characters'),
  title: z.string().max(100).optional(),
  summary: z.string().max(1000).optional(),
  location: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
  email: z.email('Invalid email address').optional().or(z.literal('')),
  linkedin: z.url('Invalid URL').optional().or(z.literal('')),
  github: z.url('Invalid URL').optional().or(z.literal('')),
  website: z.url('Invalid URL').optional().or(z.literal('')),
});

export type ProfileInput = z.infer<typeof profileSchema>;

// Skill
export const skillSchema = z.object({
  name: z
    .string()
    .min(1, 'Skill name is required')
    .max(60, 'Skill name must be less than 60 characters'),
  proficiency: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert']).optional(),
  category: z.string().max(50).optional(),
});

export type SkillInput = z.infer<typeof skillSchema>;

export const skillBulkSchema = z.object({
  skills: z.array(skillSchema).max(100),
});

export type SkillBulkInput = z.infer<typeof skillBulkSchema>;
