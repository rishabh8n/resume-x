import { projectSchema } from 'shared';
import { Router } from 'express';
import { authenticate } from '@/middleware/authenticate';
import { validate } from '@/middleware/validate';
import {
  getProjects,
  getProjectById,
  addProject,
  updateProject,
  deleteProject,
  getAllProjectsForImport,
} from '@/controllers/project.controller';

export const projectRouter: Router = Router();

projectRouter.use(authenticate);

projectRouter.get('/', getProjects);
projectRouter.get('/import', getAllProjectsForImport);
projectRouter.get('/:id', getProjectById);
projectRouter.post('/', validate(projectSchema), addProject);
projectRouter.put('/:id', validate(projectSchema), updateProject);
projectRouter.delete('/:id', deleteProject);
