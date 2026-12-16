'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDisclosure } from '@heroui/react';
import { useShallow } from 'zustand/react/shallow';
import BtnProposals from '../../../components/BtnProposals';
import AboutClient from '../job-details-page/_components/AboutClient';
import ProposalActive from './_components/ProposalActive';
import WithdrawProposalModal from '../my-proposals/_components/WithdrawProposalModal';
import PageContainer from '../../../components/layout/PageContainer';
import { getProposalApiErrorMessage } from '../my-proposals/api/proposals';
import { useProposal, useWithdrawProposal } from '../my-proposals/queries/proposals.queries';
import { selectProposalActions } from '../my-proposals/store/proposal-slice';
import {
  canEditProposal,
  canWithdrawProposal,
  getLockedMessage,
} from '../my-proposals/utils/proposal-rules';
import { useProject } from '@/app/projects/queries/projects.queries';
import { useAppStore } from '@/store';

const ProposalActiveContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const proposalId = searchParams.get('proposalId');

  const proposalQuery = useProposal(proposalId);
  const proposal = proposalQuery.data;
  const projectId = proposal?.project?.projectId ?? proposal?.projectId ?? null;
  const projectQuery = useProject(projectId);
  const project = projectQuery.data;

  const withdrawMutation = useWithdrawProposal();
  const { removeProposal } = useAppStore(useShallow(selectProposalActions));

  const { isOpen, onOpen, onClose } = useDisclosure();

  const canEdit = canEditProposal(proposal?.status);
  const canWithdraw = canWithdrawProposal(proposal?.status);
  const lockedMessage = proposal ? getLockedMessage(proposal.status) : null;

  const handleSubmitProposal = () => {
    if (!canEdit || !proposalId) return;
    router.push(`/artist-page/send-proposal?proposalId=${encodeURIComponent(proposalId)}`);
  };

  const handleWithdrawProposal = () => {
    if (!canWithdraw) return;
    withdrawMutation.reset();
    onOpen();
  };

  // The modal stays open until the request finishes, so a failure shows the
  // reason and lets the artist try again.
  const confirmWithdrawProposal = () => {
    if (!proposalId) return;
    withdrawMutation.mutate(proposalId, {
      onSuccess: (response) => {
        if (projectId) removeProposal(projectId);
        onClose();
        router.push(
          `/artist-page/my-proposals?message=${encodeURIComponent(response?.message ?? '')}`
        );
      },
    });
  };

  const handleModalOpenChange = (open: boolean) => {
    if (withdrawMutation.isPending || open) return;
    onClose();
  };

  if (proposalQuery.isPending && proposalId) {
    return (
      <PageContainer className='pb-20 pt-4 font-satoshi md:pt-7'>
        <div
          className='mt-8 animate-pulse space-y-4'
          role='status'
          aria-label='Loading proposal'
        >
          <div className='h-8 w-64 rounded bg-gray-200' />
          <div className='h-40 rounded-2xl bg-gray-100' />
          <div className='h-80 rounded-2xl bg-gray-100' />
        </div>
      </PageContainer>
    );
  }

  // A failed background refresh keeps the proposal on screen; only a proposal
  // that never loaded shows the error page.
  if (!proposalId || !proposal) {
    return (
      <PageContainer className='pb-20 pt-4 font-satoshi md:pt-7'>
        <div className='mt-8 rounded-2xl border border-red-200 bg-red-50 p-6'>
          <h1 className='font-bold text-red-900'>
            {proposalId ? 'We could not load this proposal' : 'Proposal not found'}
          </h1>
          {proposalId && (
            <p role='alert' className='mt-2 text-sm text-red-700'>
              {getProposalApiErrorMessage(proposalQuery.error)}
            </p>
          )}
          <div className='mt-4 flex items-center gap-4'>
            {proposalId && (
              <button
                type='button'
                onClick={() => proposalQuery.refetch()}
                className='rounded-full bg-[#035A7A] px-5 py-2 text-sm font-semibold text-white'
              >
                Try again
              </button>
            )}
            <Link
              href='/artist-page/my-proposals'
              className='text-sm font-semibold text-[#035A7A] underline'
            >
              Back to proposals
            </Link>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer className='pb-20 pt-4 font-satoshi md:pt-7'>
      {/* Mobile Header - outside cards */}
      <div className='mb-4 flex items-center gap-2 lg:hidden'>
        <h1 className='text-[20px] font-bold text-[#222222]'>Proposal Details</h1>
      </div>

      <div className='mb-32 mt-2 grid grid-cols-1 gap-x-8 gap-y-4 rounded-3xl bg-white px-2 py-6 pb-4 pt-4 shadow-sm lg:mb-10 lg:grid-cols-10 lg:rounded-none lg:bg-transparent lg:p-0 lg:pb-0 lg:shadow-none'>
        {/* Main Content */}
        <div className='col-span-10 lg:col-span-7'>
          <ProposalActive
            proposal={proposal}
            project={project}
            canEdit={canEdit}
            canWithdraw={canWithdraw}
            handleSubmitProposal={handleSubmitProposal}
            handleWithdrawProposal={handleWithdrawProposal}
          />
        </div>
        {/* Sidebar */}
        <div className='col-span-10 flex flex-col lg:col-span-3 lg:mt-20'>
          <div className='mb-2 hidden lg:mb-4 lg:flex'>
            <BtnProposals
              sendText='Edit Proposal'
              saveText='Withdraw Proposal'
              showSaveIcon={false}
              handleSubmitProposal={handleSubmitProposal}
              handleViewProposal={handleSubmitProposal}
              handleWithdrawProposal={handleWithdrawProposal}
              proposalSubmitted={true}
              sendDisabled={!canEdit}
              saveDisabled={!canWithdraw}
            />
          </div>
          <div>
            <AboutClient project={project} />
          </div>
        </div>
      </div>

      {lockedMessage && (
        <p
          role='status'
          className='mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700'
        >
          {lockedMessage}
        </p>
      )}

      <WithdrawProposalModal
        isOpen={isOpen}
        onOpenChange={handleModalOpenChange}
        onConfirm={confirmWithdrawProposal}
        isPending={withdrawMutation.isPending}
        errorMessage={
          withdrawMutation.isError
            ? getProposalApiErrorMessage(withdrawMutation.error)
            : undefined
        }
        projectTitle={proposal.project?.title}
      />
    </PageContainer>
  );
};

const Page = () => (
  <Suspense fallback={<div className='p-8' role='status'>Loading proposal…</div>}>
    <ProposalActiveContent />
  </Suspense>
);

export default Page;
