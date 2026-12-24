import { apiClient } from '@/lib/axios';
import type {
  BrandProposalResponse,
  BrandProjectProposal,
  ProjectProposalsResponse,
} from '../types/proposal-types';

export async function getProjectProposals(projectId: string) {
  const response = await apiClient.get<ProjectProposalsResponse>(
    `/proposals/project/${encodeURIComponent(projectId)}`
  );
  return response.data;
}

export async function getBrandProposal(proposalId: string): Promise<BrandProposalResponse> {
  const response = await apiClient.get<BrandProposalResponse>(
    `/proposals/brand/${encodeURIComponent(proposalId)}`
  );
  return response.data;
}

export function getProjectProposalCount(
  response: ProjectProposalsResponse | undefined
): number | undefined {
  if (!response?.success || !Array.isArray(response.data?.proposals)) return undefined;
  return response.data.proposals.length;
}

export type { BrandProjectProposal };
