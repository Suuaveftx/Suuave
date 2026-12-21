import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getProposal,
  listMyProposals,
  submitProposal,
  updateProposal,
  withdrawProposal,
} from '../api/proposals';
import { projectQueryKeys } from '@/app/projects/queries/projects.queries';
import type {
  ProposalInput,
  ProposalListParams,
  UpdateProposalInput,
} from '../types/proposal-types';

export const proposalQueryKeys = {
  all: ['artist-proposals'] as const,
  lists: () => [...proposalQueryKeys.all, 'list'] as const,
  list: (params: ProposalListParams) =>
    [...proposalQueryKeys.lists(), params] as const,
  details: () => [...proposalQueryKeys.all, 'detail'] as const,
  detail: (proposalId: string) =>
    [...proposalQueryKeys.details(), proposalId] as const,
};

export function useMyProposals(params: ProposalListParams) {
  return useQuery({
    queryKey: proposalQueryKeys.list(params),
    queryFn: () => listMyProposals(params),
    // Keep the current rows on screen while the next page or sort order loads.
    placeholderData: (previousData) => previousData,
  });
}

export function useProposal(proposalId: string | null) {
  return useQuery({
    queryKey: proposalId
      ? proposalQueryKeys.detail(proposalId)
      : [...proposalQueryKeys.details(), 'unselected'],
    queryFn: () => {
      if (!proposalId) throw new Error('A proposal ID is required.');
      return getProposal(proposalId);
    },
    enabled: Boolean(proposalId),
  });
}

export function useSubmitProposal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ProposalInput) => submitProposal(input),
    onSuccess: (_data, input) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: proposalQueryKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: projectQueryKeys.lists() }),
        queryClient.invalidateQueries({
          queryKey: projectQueryKeys.detail(input.projectId),
        }),
      ]),
  });
}

export function useUpdateProposal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProposalInput) => updateProposal(input),
    onSuccess: (_data, input) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: proposalQueryKeys.lists() }),
        queryClient.invalidateQueries({
          queryKey: proposalQueryKeys.detail(input.proposalId),
        }),
      ]),
  });
}

export function useWithdrawProposal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (proposalId: string) => withdrawProposal(proposalId),
    onSuccess: (_data, proposalId) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: proposalQueryKeys.lists() }),
        queryClient.invalidateQueries({
          queryKey: proposalQueryKeys.detail(proposalId),
        }),
        queryClient.invalidateQueries({ queryKey: projectQueryKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: projectQueryKeys.details() }),
      ]),
  });
}
