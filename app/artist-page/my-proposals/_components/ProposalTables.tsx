'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pagination, useDisclosure } from '@heroui/react';
import { TrashIcon } from '@heroicons/react/24/outline';
import { useShallow } from 'zustand/react/shallow';
import WithdrawProposalModal from './WithdrawProposalModal';
import { useMyProposals, useWithdrawProposal } from '../queries/proposals.queries';
import { getProposalApiErrorMessage } from '../api/proposals';
import { selectProposalActions } from '../store/proposal-slice';

import { formatListDate } from '../utils/proposal-formatters';
import {
  canWithdrawProposal,
  isProposalInactive,
  isProposalWithdrawn,
} from '../utils/proposal-rules';
import { useAppStore } from '@/store';
import type { Proposal, ProposalSort } from '../types/proposal-types';
import { useProposalCount } from '../hooks/use-proposal-count';

const PAGE_SIZE = 10;

// Sorting still works (state, query param, handler) but the control is hidden.
// Set to true to show the "Sort by" dropdown again.
const SHOW_SORT_CONTROL = false;

const SORT_OPTIONS: { value: ProposalSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

const statusColors = {
  Active: 'text-green-800',
  Inactive: 'text-red-500',
} as const;

type Notice = 'updated' | 'withdrawn' | 'deleted';

const NOTICE_TEXT: Record<Notice, string> = {
  updated: 'Your proposal was updated successfully.',
  withdrawn: 'Your proposal was withdrawn.',
  deleted: 'Your proposal was deleted.',
};

type ProposalTablesProps = {
  updated?: boolean;
  withdrawn?: boolean;
};

const ProposalTables = ({ updated = false, withdrawn = false }: ProposalTablesProps) => {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<ProposalSort>('newest');

  const incomingNotice: Notice | null = updated
    ? 'updated'
    : withdrawn
      ? 'withdrawn'
      : null;
  const [notice, setNotice] = useState<Notice | null>(incomingNotice);

  // Show the message once: take it from the URL, clean the URL so a refresh or
  // revisit does not bring it back, then hide it after a few seconds.
  useEffect(() => {
    if (!incomingNotice) return;
    setNotice(incomingNotice);
    router.replace('/artist-page/my-proposals', { scroll: false });
  }, [incomingNotice, router]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const proposalsQuery = useMyProposals({ page, limit: PAGE_SIZE, sort });
  const { count: proposalCount, isSuccess: countLoaded } = useProposalCount();
  const withdrawMutation = useWithdrawProposal();
  const { removeProposal } = useAppStore(useShallow(selectProposalActions));
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [proposalToWithdraw, setProposalToWithdraw] = useState<Proposal | null>(null);

  // A deleted proposal is withdrawn on the server (there is no delete endpoint),
  // so withdrawn proposals are not listed either.
  const proposals = (proposalsQuery.data?.proposals ?? []).filter(
    (proposal) => !isProposalWithdrawn(proposal.status)
  );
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

  const changeSort = (nextSort: ProposalSort) => {
    setSort(nextSort);
    setPage(1);
  };

  const openWithdrawModal = (proposal: Proposal) => {
    withdrawMutation.reset();
    setProposalToWithdraw(proposal);
    onOpen();
  };

  const handleModalOpenChange = (open: boolean) => {
    if (withdrawMutation.isPending || open) return;
    onClose();
    setProposalToWithdraw(null);
  };

  // Deleting withdraws the proposal on the server. The modal stays open until the
  // request finishes, so a failure keeps the artist where they are with the reason.
  const handleConfirmWithdraw = () => {
    if (!proposalToWithdraw) return;
    const target = proposalToWithdraw;
    withdrawMutation.mutate(target.id, {
      onSuccess: () => {
        const projectId = target.project?.projectId ?? target.projectId;
        if (projectId) removeProposal(projectId);
        setNotice('deleted');
        setProposalToWithdraw(null);
        onClose();
      },
    });
  };

  const isInitialLoad = proposalsQuery.isPending;
  const loadFailed = proposalsQuery.isError && !proposalsQuery.data;

  return (
    <div>
      {notice && (
        <p
          role='status'
          className='mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800'
        >
          {NOTICE_TEXT[notice]}
        </p>
      )}

      {/* Title - desktop only */}
      <div className='hidden w-full border-b-2 text-left lg:mb-[21px] lg:block'>
        <div className='mt-8 flex items-center gap-2 pb-1'>
          <h1 className='text-[28px] font-bold'>
            {countLoaded ? `My Proposals (${proposalCount})` : 'My Proposals'}
          </h1>
        </div>
      </div>

      <section className='w-full' aria-busy={proposalsQuery.isFetching}>
        {isInitialLoad ? (
          <div className='space-y-3' role='status' aria-label='Loading applications'>
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className='h-16 animate-pulse rounded-xl bg-gray-100' />
            ))}
          </div>
        ) : loadFailed ? (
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
            <Link
              href='/artist-page/project-page'
              className='mt-5 inline-block rounded-full bg-[radial-gradient(circle,#EAF9FF_19%,#CCE7F2_100%)] px-6 py-2 text-sm font-bold text-[#035A7A]'
            >
              Browse projects
            </Link>
          </div>
        ) : (
          <>
            {/* Sorting (hidden, see SHOW_SORT_CONTROL) */}
            {SHOW_SORT_CONTROL && (
              <div className='mb-3 flex items-center justify-end gap-2 text-sm text-gray-600'>
                <label htmlFor='proposal-sort'>Sort by</label>
                <select
                  id='proposal-sort'
                  value={sort}
                  onChange={(event) => changeSort(event.target.value as ProposalSort)}
                  className='rounded-lg border border-[#D1D1D1] bg-white px-3 py-1.5 text-sm text-[#222222] focus:outline-none focus:ring-2 focus:ring-[#3A98BB]'
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div
              className={`mb-10 w-full rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] lg:px-8 lg:pb-8 lg:pt-4 ${
                proposalsQuery.isPlaceholderData ? 'opacity-60' : ''
              }`}
            >
              {/* Header Row */}
              <div className='grid grid-cols-3 border-b px-8 py-4 font-bold'>
                <h4 className='text-left'>Job Posts</h4>
                <h4 className='text-center'>Date</h4>
                <h4 className='text-right'>Status</h4>
              </div>

              {/* Data Rows */}
              <div>
                {proposals.map((proposal) => {
                  const inactive = isProposalInactive(proposal.status);
                  const statusLabel = inactive ? 'Inactive' : 'Active';
                  const canWithdraw = canWithdrawProposal(proposal.status);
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
                        {formatListDate(proposal.createdAt)}
                      </Link>

                      <div className='flex items-center justify-end gap-2'>
                        <Link href={proposalHref} className={statusColors[statusLabel]}>
                          {statusLabel}
                        </Link>
                        <button
                          type='button'
                          aria-label={`Delete proposal ${proposal.project?.title ?? ''}`.trim()}
                          title={
                            canWithdraw
                              ? 'Delete proposal'
                              : 'This proposal can no longer be deleted'
                          }
                          disabled={!canWithdraw || withdrawMutation.isPending}
                          onClick={() => openWithdrawModal(proposal)}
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
          </>
        )}

        {/* Pagination – outside the card */}
        {proposals.length > 0 && (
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

      <WithdrawProposalModal
        isOpen={isOpen}
        onOpenChange={handleModalOpenChange}
        onConfirm={handleConfirmWithdraw}
        isPending={withdrawMutation.isPending}
        errorMessage={
          withdrawMutation.isError
            ? getProposalApiErrorMessage(withdrawMutation.error)
            : undefined
        }
        projectTitle={proposalToWithdraw?.project?.title}
        title='Delete Proposal?'
        message={`Are you sure you want to delete "${
          proposalToWithdraw?.project?.title ?? 'this proposal'
        }"? This action cannot be undone.`}
        confirmText='Yes, Delete'
      />
    </div>
  );
};

export default ProposalTables;
