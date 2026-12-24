// Proposal state owned by the artist "my-proposals" feature.
// It only remembers which project the artist applied to in this session; the
// server (see ../queries/proposals.queries.ts) stays the source of truth.

export type ProposalReference = {
  proposalId: string;
  status: string;
};

export type ProposalSlice = {
  /** Proposals the artist sent or touched this session, keyed by project id. */
  activeProposals: Record<string, ProposalReference>;
  addProposal: (projectId: string | number, proposal: ProposalReference) => void;
  removeProposal: (projectId: string | number) => void;
  clearProposals: () => void;
};

type ProposalSliceSetter = (
  updater: (state: ProposalSlice) => Partial<ProposalSlice>
) => void;

export const proposalSlice = (set: ProposalSliceSetter): ProposalSlice => ({
  activeProposals: {},
  addProposal: (projectId, proposal) =>
    set((state) => ({
      activeProposals: { ...state.activeProposals, [String(projectId)]: proposal },
    })),
  removeProposal: (projectId) =>
    set((state) => {
      const { [String(projectId)]: _removed, ...rest } = state.activeProposals;
      return { activeProposals: rest };
    }),
  clearProposals: () => set(() => ({ activeProposals: {} })),
});

// ---------- Selectors ----------
// Single value: use directly, e.g. useAppStore(selectProposalForProject(projectId)).
// Multiple fields: wrap in useShallow at the call site, e.g.
//   const { addProposal, removeProposal } = useAppStore(useShallow(selectProposalActions));
// (useShallow is a hook, so it cannot be called at module level.)

export const selectActiveProposals = (state: ProposalSlice) => state.activeProposals;

export const selectProposalForProject =
  (projectId: string | number | null | undefined) => (state: ProposalSlice) =>
    projectId === null || projectId === undefined || projectId === ''
      ? undefined
      : state.activeProposals[String(projectId)];

export const selectProposalActions = (state: ProposalSlice) => ({
  addProposal: state.addProposal,
  removeProposal: state.removeProposal,
});
