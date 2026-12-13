export type Proposal = Record<string, unknown>;

export type ProposalSlice = {
  activeProposals: Record<string, Proposal>;
  proposalActive: boolean;
  addProposal: (jobId: string | number, proposal: Proposal) => void;
  removeProposal: (jobId: string | number) => void;
  clearProposals: () => void;
};

type ProposalSliceSetter = (
  partial: Partial<ProposalSlice> | ((state: ProposalSlice) => Partial<ProposalSlice>)
) => void;

export const proposalSlice = (set: ProposalSliceSetter): ProposalSlice => ({
  activeProposals: {},
  proposalActive: false,
  addProposal: (jobId, proposal) =>
    set((state) => ({
      activeProposals: { ...state.activeProposals, [jobId]: proposal },
      proposalActive: true,
    })),
  removeProposal: (jobId) =>
    set((state) => {
      const activeProposals = { ...state.activeProposals };
      delete activeProposals[jobId];
      return {
        activeProposals,
        proposalActive: Object.keys(activeProposals).length > 0,
      };
    }),
  clearProposals: () => set({ activeProposals: {}, proposalActive: false }),
});

export const selectProposalActions = (state: ProposalSlice) => ({
  clearProposals: state.clearProposals,
  removeProposal: state.removeProposal,
});

export const selectProjectProposalState = (state: ProposalSlice) => ({
  activeProposals: state.activeProposals,
  proposalActive: state.proposalActive,
});
