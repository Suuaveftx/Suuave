import { useQuery } from '@tanstack/react-query';
import { getBrandProposal, getProjectProposals } from '../api/proposals';

export const brandProposalQueryKeys = {
  all: ['brand-proposals'] as const,
  project: (projectId: string) => [...brandProposalQueryKeys.all, 'project', projectId] as const,
  detail: (proposalId: string) => [...brandProposalQueryKeys.all, 'detail', proposalId] as const,
};

export function useProjectProposals(projectId: string | null) {
  return useQuery({
    queryKey: projectId
      ? brandProposalQueryKeys.project(projectId)
      : [...brandProposalQueryKeys.all, 'project', 'unselected'],
    queryFn: () => {
      if (!projectId) throw new Error('A project ID is required.');
      return getProjectProposals(projectId);
    },
    enabled: Boolean(projectId),
  });
}

export function useBrandProposal(proposalId: string | null) {
  return useQuery({
    queryKey: proposalId
      ? brandProposalQueryKeys.detail(proposalId)
      : [...brandProposalQueryKeys.all, 'detail', 'unselected'],
    queryFn: () => {
      if (!proposalId) throw new Error('A proposal ID is required.');
      return getBrandProposal(proposalId);
    },
    enabled: Boolean(proposalId),
  });
}
