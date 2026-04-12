import { apiClient } from '@/lib/api-client';
import type { ProjectInput, ApiResponse } from 'shared';

export interface Project {
  _id: string;
  name: string;
  description: string | null;
  link: string | null;
  technologies: string[];
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export const projectApi = {
  getProjects: (search?: string) =>
    apiClient.get<ApiResponse<{ projects: Project[] }>>('/project', { params: { search } }),
  getProjectById: (id: string) =>
    apiClient.get<ApiResponse<{ project: Project }>>('/project/' + id),
  addProject: (data: ProjectInput) =>
    apiClient.post<ApiResponse<{ project: Project }>>('/project', data),
  updateProject: (id: string, data: ProjectInput) =>
    apiClient.put<ApiResponse<{ project: Project }>>('/project/' + id, data),
  deleteProject: (id: string) => apiClient.delete<ApiResponse<void>>('/project/' + id),
};
