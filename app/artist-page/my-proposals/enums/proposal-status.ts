export enum ProposalStatus {
  Pending = 'pending',
  Active = 'active',
  Withdrawn = 'withdrawn',
  Rejected = 'rejected',
  Declined = 'declined',
  Accepted = 'accepted',
  Closed = 'closed',
  Cancelled = 'cancelled',
  Expired = 'expired',
}

export type ProposalStatusValue = ProposalStatus | (string & {});
