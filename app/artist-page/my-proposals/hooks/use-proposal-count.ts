import { useMyProposals } from '../queries/proposals.queries';
import { isProposalWithdrawn } from '../utils/proposal-rules';

// Same params as useAppliedProposal, so both share one cached request.
// The API caps a page at 50 items.
const COUNT_PARAMS = { page: 1, limit: 50, sort: 'newest' } as const;

/**
 * How many proposals the artist has. Withdrawn proposals are not counted
 * because the list does not show them either. The count is undefined until
 * the list has loaded, so the title never shows a wrong number.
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
  const hasMorePages = (pagination?.totalPages ?? 1) > 1;

  // More than one page: withdrawn items on other pages cannot be subtracted,
  // so fall back to the server total.
  const count =
    hasMorePages && serverTotal !== undefined
      ? serverTotal
      : proposals.filter((proposal) => !isProposalWithdrawn(proposal.status)).length;

  return { count, isSuccess: query.isSuccess };
}
