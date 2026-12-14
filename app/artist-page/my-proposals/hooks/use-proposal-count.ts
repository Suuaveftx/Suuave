import { useMyProposals } from '../queries/proposals.queries';
import { isProposalWithdrawn } from '../utils/proposal-rules';

// Same params as useAppliedProposal, so both share one cached request.
const COUNT_PARAMS = { page: 1, limit: 50, sort: 'newest' } as const;

/**
 * Read the count from the backend pagination metadata. Fall back to the loaded
 * rows only for API responses that omit a total.
 */
export function useProposalCount() {
  const query = useMyProposals(COUNT_PARAMS);
  const proposals = query.data?.proposals;
  const pagination = query.data?.pagination;

  if (!proposals) return { count: undefined, isSuccess: false };

  const serverTotal =
    pagination?.totalProposals ??
    pagination?.totalItems ??
    pagination?.total ??
    pagination?.totalProjects;
  const count =
    serverTotal ??
    proposals.filter((proposal) => !isProposalWithdrawn(proposal.status)).length;

  return { count, isSuccess: query.isSuccess };
}
