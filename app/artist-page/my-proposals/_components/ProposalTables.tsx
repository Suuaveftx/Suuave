'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Pagination, useDisclosure } from '@heroui/react';
import { TrashIcon } from '@heroicons/react/24/outline';
import { useShallow } from 'zustand/react/shallow';
import DeleteConfirmationModal from '../../../fashion-designers/my-projects/components/DeleteConfirmationModal';
import { useMyProposals, useWithdrawProposal } from '../queries/proposals.queries';
import { getProposalApiErrorMessage } from '../api/proposals';
import { selectProposalActions } from '../store/proposal-slice';
import { useAppStore } from '@/store';
import type { Proposal } from '../types/proposal-types';

const PAGE_SIZE = 10;

// The list only ever shows two states: Active or Inactive.
// Anything the client has closed off (withdrawn, rejected, ...) is Inactive;
// pending / active / accepted proposals are still live, so they are Active.
const INACTIVE_STATUSES = [
  'withdrawn',
  'rejected',
  'declined',
  'closed',
  'cancelled',
  'expired',
];

const isInactive = (status: string) => INACTIVE_STATUSES.includes(status.toLowerCase());

const statusColors = {
  Active: 'text-green-800',
  Inactive: 'text-red-500',
} as const;

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

type ProposalTablesProps = {
  submitted?: boolean;
  updated?: boolean;
  withdrawn?: boolean;
};

const ProposalTables = ({
  submitted = false,
  updated = false,
  withdrawn = false,
}: ProposalTablesProps) => {
  const [page, setPage] = useState(1);
  const sort = 'newest' as const;
  const proposalsQuery = useMyProposals({ page, limit: PAGE_SIZE, sort });
  const withdrawMutation = useWithdrawProposal();
  const { removeProposal } = useAppStore(useShallow(selectProposalActions));
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [proposalToDelete, setProposalToDelete] = useState<Proposal | null>(null);

  const proposals = proposalsQuery.data?.proposals ?? [];
  const pagination = proposalsQuery.data?.pagination;
  const totalItems =
    pagination?.totalProposals ??
    pagination?.totalItems ??
    pagination?.total ??
    pagination?.totalProjects;

  const pageSize = pagination?.limit || PAGE_SIZE;
  const hasCount = pagination?.totalPages !== undefined || totalItems !== undefined;
  const totalPages = Math.max(
    1,
    pagination?.totalPages ?? Math.ceil((totalItems ?? 0) / pageSize),
    // No count from the API: a full page means there may be a next one.
    !hasCount && proposals.length >= pageSize ? page + 1 : 1
  );

  const openDeleteModal = (proposal: Proposal) => {
    setProposalToDelete(proposal);
    onOpen();
  };

  // There is no delete endpoint for proposals, so the bin withdraws the proposal.
  // It then shows as Inactive in the list.
  const handleConfirmDelete = () => {
    if (!proposalToDelete) return;
    const target = proposalToDelete;
    withdrawMutation.mutate(target.id, {
      onSuccess: () => {
        if (target.project?.projectId) removeProposal(target.project.projectId);
      },
    });
    setProposalToDelete(null);
  };

  return (
    <div>
      {(submitted || updated || withdrawn) && (
        <p
          role='status'
          className='mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800'
        >
          {submitted
            ? 'Your proposal was sent successfully.'
            : updated
              ? 'Your proposal was updated successfully.'
              : 'Your proposal was withdrawn.'}
        </p>
      )}

      {/* Title - desktop only */}
      <div className='hidden w-full border-b-2 text-left lg:mb-[21px] lg:block'>
        <div className='mt-8 flex items-center gap-2 pb-1'>
          <h1 className='text-[28px] font-bold'>My Proposals</h1>
        </div>
      </div>

      <section className='w-full'>
        {proposalsQuery.isPending ? (
          <div className='space-y-3' role='status' aria-label='Loading applications'>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className='h-16 animate-pulse rounded-xl bg-gray-100' />
            ))}
          </div>
        ) : proposalsQuery.isError ? (
          <div className='rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center'>
            <h2 className='font-semibold text-red-900'>
              We could not load your proposals
            </h2>
            <p role='alert' className='mt-2 text-sm text-red-700'>
              {getProposalApiErrorMessage(proposalsQuery.error)}
            </p>
            <button
              type='button'
              onClick={() => proposalsQuery.refetch()}
              className='mt-4 rounded-full bg-[#035A7A] px-5 py-2 text-sm font-semibold text-white'
            >
              Try again
            </button>
          </div>
        ) : proposals.length === 0 ? (
          <div className='rounded-2xl border border-[#EAEAEA] bg-white px-6 py-14 text-center'>
            <h2 className='text-lg font-semibold text-[#222222]'>No applications yet</h2>
            <p className='mt-2 text-sm text-gray-600'>
              When you apply to a project, you can review and manage your proposal here.
            </p>
          </div>
        ) : (
          <div className='mb-10 w-full rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] lg:px-8 lg:pb-8 lg:pt-4'>
            {/* Header Row */}
            <div className='grid grid-cols-3 border-b px-8 py-4 font-bold'>
              <h4 className='text-left'>Job Posts</h4>
              <h4 className='text-center'>Date</h4>
              <h4 className='text-right'>Status</h4>
            </div>

            {/* Data Rows */}
            <div>
              {proposals.map((proposal) => {
                const inactive = isInactive(proposal.status);
                const statusLabel = inactive ? 'Inactive' : 'Active';
                const proposalHref = `/artist-page/proposal-active?proposalId=${encodeURIComponent(proposal.id)}`;

                return (
                  <div
                    key={proposal.id}
                    className='grid grid-cols-3 items-center border-b px-8 py-4 text-base text-gray-900 transition hover:bg-gray-100'
                  >
                    <Link
                      href={proposalHref}
                      className={`break-words text-left text-base font-bold tracking-[0.33px] ${
                        inactive ? 'text-gray-400' : 'text-[#3A98BB] hover:underline'
                      }`}
                    >
                      {proposal.project?.title || 'Project'}
                    </Link>

                    <Link href={proposalHref} className='text-center text-gray-600'>
                      {formatDate(proposal.createdAt)}
                    </Link>

                    <div className='flex items-center justify-end gap-2'>
                      <Link
                        href={proposalHref}
                        className={statusColors[statusLabel]}
                      >
                        {statusLabel}
                      </Link>
                      <button
                        type='button'
                        aria-label={`Withdraw proposal ${proposal.project?.title ?? ''}`.trim()}
                        disabled={inactive || withdrawMutation.isPending}
                        onClick={() => openDeleteModal(proposal)}
                        className='text-gray-500 transition-colors hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-gray-500'
                      >
                        <TrashIcon className='h-4 w-4' />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {withdrawMutation.isError && (
          <p
            role='alert'
            className='mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700'
          >
            {getProposalApiErrorMessage(withdrawMutation.error)}
          </p>
        )}

        {/* Pagination – outside the card */}
        {totalPages > 1 && proposals.length > 0 && (
          <div className='mb-16 mt-6 flex w-full items-center justify-center'>
            <Pagination
              showControls
              total={totalPages}
              page={page}
              onChange={setPage}
              isDisabled={proposalsQuery.isFetching}
              classNames={{ cursor: 'bg-[#3A98BB] text-white' }}
            />
          </div>
        )}
      </section>

      <DeleteConfirmationModal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        onConfirm={handleConfirmDelete}
        projectTitle={proposalToDelete?.project?.title}
        title='Withdraw Proposal?'
        message={`Are you sure you want to withdraw "${proposalToDelete?.project?.title ?? 'this proposal'}"? This action cannot be undone.`}
        confirmButtonText='Withdraw'
      />
    </div>
  );
};

export default ProposalTables;
