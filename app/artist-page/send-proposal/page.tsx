'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useShallow } from 'zustand/react/shallow';

import PageContainer from '../../../components/layout/PageContainer';
import AboutClient from '../job-details-page/_components/AboutClient';
import BtnProposals from '../../../components/BtnProposals';
import ProposalPopUp from './_components/ProposalPopUp';
import ProposalPopUpMobile from './_components/ProposalPopUpMobile';
import ProposalForm, {
  PROPOSAL_FORM_ID,
} from './_components/ProposalForm';
import type { ProposalFormValues } from '../my-proposals/types/proposal-types';

import { getProjectApiErrorMessage } from '@/app/projects/api/projects';
import { useProject } from '@/app/projects/queries/projects.queries';

import { getProposalApiErrorMessage } from '../my-proposals/api/proposals';
import {
  useProposal,
  useSubmitProposal,
  useUpdateProposal,
} from '../my-proposals/queries/proposals.queries';

import { selectProposalActions } from '../my-proposals/store/proposal-slice';
import { canEditProposal } from '../my-proposals/utils/proposal-rules';
import { useAppStore } from '@/store';

const SendProposalPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const requestedProjectId = searchParams.get('id');
  const proposalId = searchParams.get('proposalId');

  const proposalQuery = useProposal(proposalId);
  const proposal = proposalQuery.data;

  const projectId =
    proposal?.project?.projectId ?? proposal?.projectId ?? requestedProjectId;

  const projectQuery = useProject(projectId);
  const project = projectQuery.data;

  const submitMutation = useSubmitProposal();
  const updateMutation = useUpdateProposal();

  const { addProposal } = useAppStore(useShallow(selectProposalActions));

  const isEditMode = Boolean(proposalId);
  const [isSentOpen, setIsSentOpen] = useState(false);
  const [submissionMessage, setSubmissionMessage] = useState('');

  const handleCancel = () => {
    router.push(
      proposalId
        ? `/artist-page/proposal-active?proposalId=${encodeURIComponent(proposalId)}`
        : '/artist-page/project-page'
    );
  };

  const handleSubmit = (values: ProposalFormValues) => {
    if (!projectId || !project) return;

    // Update an existing proposal.
    if (proposalId && proposal) {
      if (!canEditProposal(proposal.status)) return;

      updateMutation.mutate(
        {
          proposalId,
          coverLetter: values.coverLetter,
          amount: values.amount,
          duration: values.duration,
          workSamples: values.workSamples,
          removeWorkSamples: values.removeWorkSamples,
        },
        {
          onSuccess: (response) => {
            addProposal(projectId, { proposalId, status: proposal.status });
            router.push(
              `/artist-page/my-proposals?message=${encodeURIComponent(response.message)}`
            );
          },
        }
      );

      return;
    }

    // Submit a new proposal.
    submitMutation.mutate(
      {
        projectId,
        coverLetter: values.coverLetter,
        amount: values.amount,
        duration: values.duration,
        workSamples: values.workSamples,
      },
      {
        onSuccess: (response) => {
          const submittedProposal = response.data;
          addProposal(projectId, {
            proposalId: submittedProposal.proposalId,
            status: submittedProposal.status,
          });
          setSubmissionMessage(response.message);
          setIsSentOpen(true);
        },
      }
    );
  };

  // Closing the success popup takes the artist to their applications, where the
  // new proposal is listed.
  const handleSentOpenChange = (open: boolean) => {
    setIsSentOpen(open);

    if (!open) {
      router.push('/artist-page/my-proposals');
    }
  };

  const submitForm = () => {
    (
      document.getElementById(PROPOSAL_FORM_ID) as HTMLFormElement | null
    )?.requestSubmit();
  };

  const isLoading =
    (Boolean(proposalId) && proposalQuery.isPending) ||
    (Boolean(projectId) && projectQuery.isPending);

  if (isLoading) {
    return (
      <PageContainer className='pb-20 pt-6'>
        <div
          className='animate-pulse space-y-4'
          role='status'
          aria-label={isEditMode ? 'Loading proposal' : 'Loading project'}
        >
          <div className='h-8 w-64 rounded bg-gray-200' />
          <div className='h-48 rounded-2xl bg-gray-200' />
        </div>
      </PageContainer>
    );
  }

  // Only data that never loaded counts as a load error. If a background refresh
  // fails while the form is open, keep the form so unsaved changes are not lost.
  const loadError =
    proposalQuery.isError && !proposal
      ? getProposalApiErrorMessage(proposalQuery.error)
      : projectQuery.isError && !project
        ? getProjectApiErrorMessage(projectQuery.error)
        : undefined;

  const missingProjectId = Boolean(proposalId && proposal && !projectId);

  if (!projectId || !project || (proposalId && !proposal) || loadError) {
    const heading = proposalId
      ? 'We could not load this proposal'
      : projectId
        ? 'We could not load this project'
        : 'Project not found';

    return (
      <PageContainer className='pb-20 pt-6'>
        <div className='rounded-2xl border border-[#EAEAEA] bg-white px-6 py-12 text-center'>
          <h1 className='text-xl font-bold text-[#222222]'>{heading}</h1>

          {(loadError || missingProjectId || (!projectId && !proposalId)) && (
            <p role='alert' className='mt-2 text-sm text-gray-600'>
              {loadError ??
                (missingProjectId
                  ? 'This proposal is not linked to a project.'
                  : 'Open a project before sending a proposal.')}
            </p>
          )}

          {loadError && (
            <button
              type='button'
              onClick={() =>
                proposalQuery.isError && !proposal
                  ? proposalQuery.refetch()
                  : projectQuery.refetch()
              }
              className='mt-5 rounded-full bg-[#035A7A] px-5 py-2 text-sm font-semibold text-white'
            >
              Try again
            </button>
          )}

          <Link
            href='/artist-page/project-page'
            className='mt-5 inline-block text-sm font-semibold text-[#035A7A] underline'
          >
            Back to projects
          </Link>
        </div>
      </PageContainer>
    );
  }

  const mutationError = updateMutation.isError
    ? getProposalApiErrorMessage(updateMutation.error)
    : submitMutation.isError
      ? getProposalApiErrorMessage(submitMutation.error)
      : undefined;

  const isLocked = proposal ? !canEditProposal(proposal.status) : false;

  const isSubmitting = submitMutation.isPending || updateMutation.isPending;

  return (
    <PageContainer className='pb-20 pt-0 font-satoshi lg:pt-0'>
      {/* Desktop Header */}
      <section className='mb-[29.34px] mt-4 hidden text-left lg:block'>
        <div className='w-full border-b-2'>
          <h1 className='text-2xl font-bold'>
            {isEditMode ? 'Proposal Details' : 'Send Proposal'}
          </h1>
        </div>
      </section>

      {/* Mobile Header */}
      <div className='mb-4 flex items-center gap-2 lg:hidden'>
        <h1 className='text-[28px] font-bold text-[#222222]'>
          {isEditMode ? 'Proposal Details' : 'Send Proposal'}
        </h1>
      </div>

      <div className='mb-32 mt-2 grid grid-cols-1 gap-x-8 gap-y-4 rounded-3xl bg-white px-2 pb-4 pt-4 shadow-sm lg:mb-10 lg:grid-cols-10 lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none'>
        {/* Main Content */}
        <div className='col-span-10 lg:col-span-7'>
          <ProposalForm
            project={project}
            initialProposal={proposal}
            isSubmitting={isSubmitting}
            errorMessage={mutationError}
            isLocked={isLocked}
            onSubmit={handleSubmit}
          />
        </div>

        {/* Sidebar */}
        <div className='col-span-10 flex flex-col lg:col-span-3'>
          <div className='mb-2 hidden lg:mb-4 lg:flex'>
            <BtnProposals
              handleSubmitProposal={submitForm}
              sendText={isEditMode ? 'Update' : 'Send Proposal'}
              saveText='Cancel'
              handleSave={handleCancel}
              showSaveIcon={false}
              sendDisabled={isLocked || isSubmitting}
              saveDisabled={isSubmitting}
            />
          </div>

          <div className='mx-auto mt-2 w-full lg:mx-0 lg:mt-4'>
            <AboutClient project={project} />
          </div>
        </div>
      </div>

      {/* Mobile Sticky Footer */}
      <div className='fixed bottom-0 left-0 z-[100] w-full border-t border-gray-200 bg-white px-4 py-4 shadow-[0_-4px_15px_rgba(0,0,0,0.08)] lg:hidden'>
        <div className='flex w-full justify-between gap-4'>
          <button
            type='button'
            disabled={isSubmitting}
            onClick={handleCancel}
            className='flex-1 rounded-full border border-[#3A98BB] bg-white py-3 text-[14px] font-medium text-[#222222] disabled:opacity-60'
          >
            Cancel
          </button>

          <button
            type='submit'
            form={PROPOSAL_FORM_ID}
            disabled={isLocked || isSubmitting}
            className='flex-1 rounded-full bg-[radial-gradient(circle,#EAF9FF_19%,#CCE7F2_100%)] py-3 text-[14px] font-bold text-[#035A7A] shadow-sm disabled:opacity-60'
          >
            {isEditMode ? 'Update' : 'Send Proposal'}
          </button>
        </div>
      </div>

      {/* Proposal success popups */}
      <ProposalPopUp
        isOpen={isSentOpen}
        onOpenChange={handleSentOpenChange}
        successMessage={submissionMessage}
      />

      <ProposalPopUpMobile
        isOpen={isSentOpen}
        onOpenChange={handleSentOpenChange}
        successMessage={submissionMessage}
      />
    </PageContainer>
  );
};

const Page = () => (
  <Suspense
    fallback={
      <div className='p-8' role='status'>
        Loading proposal…
      </div>
    }
  >
    <SendProposalPageContent />
  </Suspense>
);

export default Page;
