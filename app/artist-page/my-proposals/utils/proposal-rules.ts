import { ProposalStatus } from '../enums/proposal-status';
import type { ProposalStatusValue } from '../enums/proposal-status';

// Same rules the proposal API enforces: only pending proposals can be edited,
// pending and active ones can be withdrawn.
const EDITABLE_STATUSES: ProposalStatusValue[] = [ProposalStatus.Pending];
const WITHDRAWABLE_STATUSES: ProposalStatusValue[] = [
  ProposalStatus.Pending,
  ProposalStatus.Active,
];

// The list only shows two states, Active or Inactive. Anything the client has
// closed off is Inactive; pending / active / accepted proposals are still live.
const INACTIVE_STATUSES: ProposalStatusValue[] = [
  ProposalStatus.Withdrawn,
  ProposalStatus.Rejected,
  ProposalStatus.Declined,
  ProposalStatus.Closed,
  ProposalStatus.Cancelled,
  ProposalStatus.Expired,
];

export const normalizeStatus = (status?: ProposalStatusValue | null) =>
  (status ?? '').toLowerCase();

export const formatStatusLabel = (status?: ProposalStatusValue | null) =>
  normalizeStatus(status).replace(/_/g, ' ');

export const canEditProposal = (status?: ProposalStatusValue | null) =>
  EDITABLE_STATUSES.includes(normalizeStatus(status));

export const canWithdrawProposal = (status?: ProposalStatusValue | null) =>
  WITHDRAWABLE_STATUSES.includes(normalizeStatus(status));

export const isProposalInactive = (status?: ProposalStatusValue | null) =>
  INACTIVE_STATUSES.includes(normalizeStatus(status));

export const isProposalWithdrawn = (status?: ProposalStatusValue | null) =>
  normalizeStatus(status) === ProposalStatus.Withdrawn;

/** Explains why a proposal can no longer be edited or withdrawn, or null when both are still allowed. */
export const getLockedMessage = (status?: ProposalStatusValue | null): string | null => {
  const canEdit = canEditProposal(status);
  const canWithdraw = canWithdrawProposal(status);
  const label = formatStatusLabel(status);

  if (canEdit && canWithdraw) return null;
  if (!canEdit && !canWithdraw) {
    return `This proposal is ${label}. It can no longer be edited or withdrawn.`;
  }
  return `This proposal is ${label}. It can no longer be edited, but you can still withdraw it.`;
};
