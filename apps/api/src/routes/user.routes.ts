import { Router } from 'express';

import { authenticate } from '@/middleware/authenticate';
import { validate } from '@/middleware/validate';
import { authRateLimit } from '@/middleware/rate-limit';
import { profileSchema } from 'shared';
import {
  getUserProfile,
  updateUserProfile,
  getSettings,
  getProfileImport,
} from '@/controllers/user.controller';
import {
  getSkills,
  addSkill,
  updateSkill,
  deleteSkill,
  bulkReplaceSkills,
} from '@/controllers/skills.controller';
import { skillSchema, skillBulkSchema } from 'shared';

export const userRouter: Router = Router();

userRouter.use(authenticate);

// User profile routes
userRouter.get('/profile', getUserProfile);
userRouter.put('/profile', validate(profileSchema), updateUserProfile);
userRouter.get('/profile/import', getProfileImport);

// User settings route
userRouter.get('/settings', getSettings);

// Skills routes
userRouter.get('/skills', getSkills);
userRouter.post('/skills', validate(skillSchema), addSkill);
userRouter.put('/skills/:id', validate(skillSchema), updateSkill);
userRouter.delete('/skills/:id', deleteSkill);
userRouter.put('/skills/bulk', validate(skillBulkSchema), bulkReplaceSkills);
