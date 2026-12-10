import type { ProposalStatus } from '../types/proposal-types';

// Same rules the proposal API enforces: only pending proposals can be edited,
// pending and active ones can be withdrawn.
const EDITABLE_STATUSES = ['pending'];
const WITHDRAWABLE_STATUSES = ['pending', 'active'];

// The list only shows two states, Active or Inactive. Anything the client has
// closed off is Inactive; pending / active / accepted proposals are still live.
const INACTIVE_STATUSES = [
  'withdrawn',
  'rejected',
  'declined',
  'closed',
  'cancelled',
  'expired',
];

export const normalizeStatus = (status?: ProposalStatus | null) =>
  (status ?? '').toLowerCase();

export const formatStatusLabel = (status?: ProposalStatus | null) =>
  normalizeStatus(status).replace(/_/g, ' ');

export const canEditProposal = (status?: ProposalStatus | null) =>
  EDITABLE_STATUSES.includes(normalizeStatus(status));

export const canWithdrawProposal = (status?: ProposalStatus | null) =>
  WITHDRAWABLE_STATUSES.includes(normalizeStatus(status));

export const isProposalInactive = (status?: ProposalStatus | null) =>
  INACTIVE_STATUSES.includes(normalizeStatus(status));

export const isProposalWithdrawn = (status?: ProposalStatus | null) =>
  normalizeStatus(status) === 'withdrawn';

/** Explains why a proposal can no longer be edited or withdrawn, or null when both are still allowed. */
export const getLockedMessage = (status?: ProposalStatus | null): string | null => {
  const canEdit = canEditProposal(status);
  const canWithdraw = canWithdrawProposal(status);
  const label = formatStatusLabel(status);

  if (canEdit && canWithdraw) return null;
  if (!canEdit && !canWithdraw) {
    return `This proposal is ${label}. It can no longer be edited or withdrawn.`;
  }
  return `This proposal is ${label}. It can no longer be edited, but you can still withdraw it.`;
};
