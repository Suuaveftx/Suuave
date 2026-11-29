import type { AppStore } from '@/store';

export type ProposalReference = {
  id?: string;
  proposalId?: string;
  status?: string;
  [key: string]: unknown;
};

export type ProposalSlice = {
  activeProposals: Record<string, ProposalReference>;
  addProposal: (projectId: string | number, proposal: ProposalReference) => void;
  removeProposal: (projectId: string | number) => void;
  clearProposals: () => void;
};

type ProposalSliceSetter = (partial: Partial<ProposalSlice>) => void;
type ProposalSliceGetter = () => ProposalSlice;

export const proposalSlice = (
  set: ProposalSliceSetter,
  get: ProposalSliceGetter
): ProposalSlice => ({
  activeProposals: {},
  addProposal: (projectId, proposal) =>
    set({
      activeProposals: {
        ...get().activeProposals,
        [String(projectId)]: proposal,
      },
    }),
  removeProposal: (projectId) => {
    const activeProposals = { ...get().activeProposals };
    delete activeProposals[String(projectId)];
    set({ activeProposals });
  },
  clearProposals: () => set({ activeProposals: {} }),
});

export const selectProposalForProject =
  (projectId: string | number) => (state: AppStore) =>
    state.activeProposals[String(projectId)];

export const selectProposalActions = (state: AppStore) => ({
  addProposal: state.addProposal,
  removeProposal: state.removeProposal,
});
