import { apiClient } from '@/lib/api-client';
import type { ProfileInput, SkillInput, SkillBulkInput, ApiResponse } from 'shared';

export interface Profile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  title: string | null;
  summary: string | null;
  location: string | null;
  phone: string | null;
  email: string | null;
  linkedin: string | null;
  github: string | null;
  website: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  _id: string;
  name: string;
  proficiency?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert' | null;
  category: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  email: string;
  role: string;
  plan: string;
  isEmailVerified: boolean;
  oauthProvider: string | null;
  hasPassword: boolean;
  createdAt: string;
}

export const userApi = {
  // profile
  getProfile: () => apiClient.get<ApiResponse<{ profile: Profile }>>('/user/profile'),
  updateProfile: (data: ProfileInput) =>
    apiClient.put<ApiResponse<{ profile: Profile }>>('/user/profile', data),
  getProfileImport: () =>
    apiClient.get<ApiResponse<{ profile: Profile; skills: Skill[] }>>('/user/profile/import'),

  // settings
  getSettings: () => apiClient.get<ApiResponse<{ settings: UserSettings }>>('/user/settings'),

  // skills
  getSkills: () => apiClient.get<ApiResponse<{ skills: Skill[] }>>('/user/skills'),
  addSkill: (data: SkillInput) =>
    apiClient.post<ApiResponse<{ skill: Skill }>>('/user/skills', data),
  updateSkill: (id: string, data: SkillInput) =>
    apiClient.put<ApiResponse<{ skill: Skill }>>(`/user/skills/${id}`, data),
  deleteSkill: (id: string) => apiClient.delete<ApiResponse<void>>(`/user/skills/${id}`),
  bulkReplaceSkills: (data: SkillBulkInput) =>
    apiClient.put<ApiResponse<{ skills: Skill[] }>>('/user/skills/bulk', data),
};
