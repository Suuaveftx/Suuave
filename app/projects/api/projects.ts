import axios from 'axios';
import { apiClient } from '@/lib/axios';
import type {
  CreateProjectRequest,
  CreateProjectResponse,
  DeleteProjectResponse,
  ProjectApiError,
  ProjectApiModel,
  ProjectApiResponse,
  ProjectDetailApiResponse,
  ProjectFileUploadResponse,
  ProjectId,
  ProjectListParams,
  ProjectPagination,
  ProjectsApiResponse,
  ToggleSaveProjectResponse,
  UpdateProjectRequest,
} from '../types/project-types';

const PROJECTS_ENDPOINT = '/projects';

export type ProjectListResult = {
  projects: ProjectApiModel[];
  pagination: ProjectPagination;
  message: string;
  success: boolean;
};

export type UploadProjectReferenceInput = {
  file: File;
  projectId: ProjectId;
};

export async function listProjects(
  params: ProjectListParams = {}
): Promise<ProjectsApiResponse> {
  const response = await apiClient.get<ProjectsApiResponse>(PROJECTS_ENDPOINT, {
    params,
  });
  return response.data;
}

export async function getProject(projectId: ProjectId): Promise<ProjectDetailApiResponse> {
  const response = await apiClient.get<ProjectDetailApiResponse>(
    `${PROJECTS_ENDPOINT}/${encodeURIComponent(projectId)}`
  );
  return response.data;
}

export async function createProject(
  input: CreateProjectRequest
): Promise<CreateProjectResponse> {
  const response = await apiClient.post<CreateProjectResponse>(PROJECTS_ENDPOINT, input);
  return response.data;
}

export async function updateProject(
  projectId: ProjectId,
  input: UpdateProjectRequest
): Promise<ProjectApiResponse<unknown>> {
  const response = await apiClient.patch<ProjectApiResponse<unknown>>(
    `${PROJECTS_ENDPOINT}/${encodeURIComponent(projectId)}`,
    input
  );
  return response.data;
}

export async function deleteProject(
  projectId: ProjectId
): Promise<DeleteProjectResponse | undefined> {
  const response = await apiClient.delete<DeleteProjectResponse>(
    `${PROJECTS_ENDPOINT}/${encodeURIComponent(projectId)}`
  );
  // A successful delete may come back without a body (e.g. 204)
  return response.data;
}

export async function toggleSaveProject(
  projectId: ProjectId
): Promise<ToggleSaveProjectResponse> {
  const response = await apiClient.post<ToggleSaveProjectResponse>(
    `${PROJECTS_ENDPOINT}/${encodeURIComponent(projectId)}/save`
  );
  return response.data;
}

export async function uploadProjectReference({
  file,
  projectId,
}: UploadProjectReferenceInput): Promise<ProjectFileUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileableType', 'project');
  formData.append('fileableId', projectId);

  const response = await apiClient.post<ProjectFileUploadResponse>(
    '/files/upload',
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return response.data;
}

export function getProjectApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ProjectApiError>(error)) {
    const response = error.response?.data;
    return (
      response?.message ||
      response?.errors?.map((item) => item.message).join(' ') ||
      response?.error ||
      ''
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return '';
}

export function getProjectApiErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}
