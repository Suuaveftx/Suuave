import { useMemo } from 'react';
import { useAppStore } from '@/store';
import { useMyProposals } from '../queries/proposals.queries';
import { selectActiveProposals } from '../store/proposal-slice';
import { isProposalWithdrawn } from '../utils/proposal-rules';

// Same params as useAppliedProposal, so both share one cached request.
// The API caps a page at 50 items.
const LOOKUP_PARAMS = { page: 1, limit: 50, sort: 'newest' } as const;

/**
 * Ids of the projects the artist has a live (not withdrawn) proposal for.
 * Once the list has loaded the server decides; until then the proposals sent
 * this session are used so the "Applied" status does not flicker.
 */
export function useAppliedProjectIds() {
  const stored = useAppStore(selectActiveProposals);
  const proposals = useMyProposals(LOOKUP_PARAMS).data?.proposals;

  return useMemo(() => {
    if (!proposals) return new Set(Object.keys(stored));

    const ids = new Set<string>();
    proposals.forEach((proposal) => {
      if (isProposalWithdrawn(proposal.status)) return;
      const projectId = proposal.project?.projectId ?? proposal.projectId;
      if (projectId) ids.add(String(projectId));
    });
    return ids;
  }, [proposals, stored]);
}
