import { Project, type IProject } from '../models/project.model';
import { asyncHandler } from '@/lib/async-handler';
import type { RequestHandler } from 'express';
import { AppError } from '@/lib/app-error';
import type { ProjectInput } from 'shared';
import { ApiResponse } from '@/lib/api-response';

export const getProjects: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const search = req.query.search as string | undefined;
  const filter: any = { userId };
  if (search) {
    filter['$or'] = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { technologies: { $in: [new RegExp(search, 'i')] } },
    ];
  }
  const projects = await Project.find(filter).sort({ startDate: -1, endDate: -1, createdAt: -1 });

  return res.status(200).json(ApiResponse({ projects }, 'Projects retrieved successfully'));
});

export const getProjectById: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const projectId = req.params.id;
  const project = await Project.findOne({ _id: projectId, userId });
  if (!project) {
    throw AppError.notFound('Project not found');
  }
  return res.status(200).json(ApiResponse({ project }, 'Project retrieved successfully'));
});

export const addProject: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const projectInput = req.body as ProjectInput;

  const project = await Project.create({ ...projectInput, userId });

  return res.status(201).json(ApiResponse({ project }, 'Project added successfully'));
});

export const updateProject: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const projectId = req.params.id;
  const projectInput = req.body as ProjectInput;
  const project = await Project.findOneAndUpdate(
    { _id: projectId, userId },
    { $set: projectInput },
    { new: true, runValidators: true },
  );

  if (!project) {
    throw AppError.notFound('Project not found');
  }
  return res.status(200).json(ApiResponse({ project }, 'Project updated successfully'));
});

export const deleteProject: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const projectId = req.params.id;
  const project = await Project.deleteOne({ _id: projectId, userId });
  if (project.deletedCount === 0) {
    throw AppError.notFound('Project not found');
  }
  return res.status(204).json(ApiResponse(null, 'Project deleted successfully'));
});

export const getAllProjectsForImport: RequestHandler = asyncHandler(async (req, res) => {
  const userId = req.user?.userId;
  const projects = await Project.find({ userId })
    .sort({
      startDate: -1,
      endDate: -1,
      createdAt: -1,
    })
    .lean();
  return res.status(200).json(ApiResponse({ projects }, 'Projects retrieved successfully'));
});
