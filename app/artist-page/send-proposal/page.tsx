'use client';

import React, { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useShallow } from 'zustand/react/shallow';
import PageContainer from '../../../components/layout/PageContainer';
import ProposalForm, {
  type ProposalFormValues,
} from './_components/ProposalForm';
import { useProject } from '@/app/projects/queries/projects.queries';
import { getProjectApiErrorMessage } from '@/app/projects/api/projects';
import { getProposalApiErrorMessage } from '../my-proposals/api/proposals';
import { selectProposalActions } from '../my-proposals/store/proposal-slice';
import { useAppStore } from '@/store';
import {
  useProposal,
  useSubmitProposal,
  useUpdateProposal,
} from '../my-proposals/queries/proposals.queries';

const SendProposalPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = searchParams.get('id');
  const proposalId = searchParams.get('proposalId');
  const isEditMode = Boolean(proposalId);

  const proposalQuery = useProposal(proposalId);
  const proposal = proposalQuery.data;
  const relatedProjectId = isEditMode
    ? proposal?.project?.projectId ?? null
    : projectId;
  const projectQuery = useProject(relatedProjectId);
  const submitMutation = useSubmitProposal();
  const updateMutation = useUpdateProposal();
  const { addProposal } = useAppStore(useShallow(selectProposalActions));

  const isSubmitting = submitMutation.isPending || updateMutation.isPending;
  const mutationError = submitMutation.error || updateMutation.error;
  const errorMessage = mutationError
    ? getProposalApiErrorMessage(mutationError)
    : undefined;

  const handleSubmit = (values: ProposalFormValues) => {
    if (proposalId && proposal) {
      updateMutation.mutate(
        { ...values, proposalId },
        { onSuccess: () => router.push('/artist-page/my-proposals?updated=1') }
      );
      return;
    }

    if (!projectId) return;
    const { removeWorkSamples: _removeWorkSamples, ...proposalInput } = values;
    submitMutation.mutate(
      { ...proposalInput, projectId },
      {
        onSuccess: (response) => {
          addProposal(projectId, {
            id: response.proposalId,
            proposalId: response.proposalId,
            status: response.status,
          });
          router.push('/artist-page/my-proposals?submitted=1');
        },
      }
    );
  };

  if (isEditMode && proposalQuery.isPending) {
    return (
      <PageContainer className='py-10'>
        <p role='status' className='text-sm text-gray-600'>Loading proposal…</p>
      </PageContainer>
    );
  }

  if (isEditMode && proposalQuery.isError) {
    return (
      <PageContainer className='py-10'>
        <div className='rounded-2xl border border-red-200 bg-red-50 p-6'>
          <h1 className='font-bold text-red-900'>We could not load this proposal</h1>
          <p role='alert' className='mt-2 text-sm text-red-700'>
            {getProposalApiErrorMessage(proposalQuery.error)}
          </p>
          <button
            type='button'
            onClick={() => proposalQuery.refetch()}
            className='mt-4 rounded-full bg-[#035A7A] px-5 py-2 text-sm font-semibold text-white'
          >
            Try again
          </button>
        </div>
      </PageContainer>
    );
  }

  if (!relatedProjectId) {
    return (
      <PageContainer className='py-10'>
        <p role='alert' className='text-sm text-red-700'>
          A project is required before you can submit a proposal.
        </p>
      </PageContainer>
    );
  }

  if (projectQuery.isPending) {
    return (
      <PageContainer className='py-10'>
        <p role='status' className='text-sm text-gray-600'>Loading project…</p>
      </PageContainer>
    );
  }

  if (projectQuery.isError || !projectQuery.data) {
    return (
      <PageContainer className='py-10'>
        <div className='rounded-2xl border border-red-200 bg-red-50 p-6'>
          <h1 className='font-bold text-red-900'>We could not load the related project</h1>
          <p role='alert' className='mt-2 text-sm text-red-700'>
            {getProjectApiErrorMessage(projectQuery.error)}
          </p>
          <button
            type='button'
            onClick={() => projectQuery.refetch()}
            className='mt-4 rounded-full bg-[#035A7A] px-5 py-2 text-sm font-semibold text-white'
          >
            Try again
          </button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer className='pb-24 pt-4 font-satoshi lg:pt-7'>
      <div className='mb-5 flex items-center justify-between border-b-2 border-[#EAEAEA] pb-3'>
        <h1 className='text-2xl font-bold text-[#222222]'>
          {isEditMode ? 'Edit Proposal' : 'Send Proposal'}
        </h1>
        <button
          type='button'
          onClick={() => router.push('/artist-page/my-proposals')}
          className='text-sm font-semibold text-[#035A7A] underline'
        >
          Cancel
        </button>
      </div>
      <ProposalForm
        key={proposalId || projectId}
        project={{
          ...projectQuery.data,
          projectId: projectQuery.data.projectId,
        }}
        initialProposal={proposal}
        isSubmitting={isSubmitting}
        errorMessage={errorMessage}
        isLocked={Boolean(proposal && proposal.status !== 'pending')}
        onSubmit={handleSubmit}
      />
    </PageContainer>
  );
};

const Page = () => (
  <Suspense fallback={<div className='p-8' role='status'>Loading proposal form…</div>}>
    <SendProposalPageContent />
  </Suspense>
);

export default Page;
