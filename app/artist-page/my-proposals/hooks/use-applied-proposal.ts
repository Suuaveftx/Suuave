import { useMemo } from 'react';
import { useAppStore } from '@/store';
import { useMyProposals } from '../queries/proposals.queries';
import { selectProposalForProject } from '../store/proposal-slice';
import { isProposalWithdrawn } from '../utils/proposal-rules';
import type { ProposalReference } from '../store/proposal-slice';

// The API caps a page at 50 items.
const LOOKUP_PARAMS = { page: 1, limit: 50, sort: 'newest' } as const;

/**
 * The artist's live (not withdrawn) proposal for a project, if any.
 * Once the list has loaded the server decides; until then the proposal the
 * artist sent this session is used so the page does not flicker.
 */
export function useAppliedProposal(projectId: string | null | undefined) {
  const stored = useAppStore(selectProposalForProject(projectId));
  const listQuery = useMyProposals(LOOKUP_PARAMS);
  const proposals = listQuery.data?.proposals;

  const proposal = useMemo<ProposalReference | undefined>(() => {
    if (!projectId) return undefined;
    if (!proposals) return stored;

    const match = proposals.find(
      (item) =>
        (item.project?.projectId ?? item.projectId) === projectId &&
        !isProposalWithdrawn(item.status)
    );
    return match
      ? { proposalId: match.proposalId ?? match.id, status: match.status }
      : undefined;
  }, [projectId, proposals, stored]);

  return { proposal, isResolving: listQuery.isPending && !stored };
}
