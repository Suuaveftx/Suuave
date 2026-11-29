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
  type ProposalFormValues,
} from './_components/ProposalForm';
import { getProjectApiErrorMessage } from '@/app/projects/api/projects';
import { useProject } from '@/app/projects/queries/projects.queries';
import { getProposalApiErrorMessage } from '../my-proposals/api/proposals';
import {
  useProposal,
  useSubmitProposal,
  useUpdateProposal,
} from '../my-proposals/queries/proposals.queries';
import { selectProposalActions } from '../my-proposals/store/proposal-slice';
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

  const handleCancel = () => {
    router.push(
      proposalId
        ? `/artist-page/proposal-active?proposalId=${encodeURIComponent(proposalId)}`
        : '/artist-page/project-page'
    );
  };

  const handleSubmit = (values: ProposalFormValues) => {
    if (!projectId || !project) return;

    if (proposalId && proposal) {
      if (proposal.status.toLowerCase() !== 'pending') return;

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
          onSuccess: () => {
            addProposal(projectId, {
              id: proposalId,
              proposalId,
              status: proposal.status,
            });
            router.push('/artist-page/my-proposals?updated=1');
          },
        }
      );
      return;
    }

    submitMutation.mutate(
      {
        projectId,
        coverLetter: values.coverLetter,
        amount: values.amount,
        duration: values.duration,
        workSamples: values.workSamples,
      },
      {
        onSuccess: (submittedProposal) => {
          addProposal(projectId, {
            id: submittedProposal.proposalId,
            proposalId: submittedProposal.proposalId,
            status: submittedProposal.status,
          });
          setIsSentOpen(true);
        },
      }
    );
  };

  // Closing the "Proposal Sent!" card (OK or Esc) leaves the page like the mock does.
  const handleSentOpenChange = (open: boolean) => {
    setIsSentOpen(open);
    if (!open) router.push('/artist-page/project-page');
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

  const loadError = proposalQuery.isError
    ? getProposalApiErrorMessage(proposalQuery.error)
    : projectQuery.isError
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
                proposalQuery.isError ? proposalQuery.refetch() : projectQuery.refetch()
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

  const isLocked = proposal ? proposal.status.toLowerCase() !== 'pending' : false;
  const isSubmitting = submitMutation.isPending || updateMutation.isPending;

  return (
    <PageContainer className='pb-20 pt-0 lg:pt-0 font-satoshi'>
      {/* Desktop Header */}
      <section className='hidden lg:block lg:mb-[29.34px] lg:mt-4'>
        <div className='border-b-2 text-left w-full'>
          <h1 className='font-bold text-2xl'>
            {isEditMode ? 'Proposal Details' : 'Send Proposal'}
          </h1>
        </div>
      </section>

      {/* Mobile Header - outside cards */}
      <div className='flex items-center gap-2 mb-4 lg:hidden'>
        <h1 className='text-[28px] font-bold text-[#222222]'>
          {isEditMode ? 'Proposal Details' : 'Send Proposal'}
        </h1>
      </div>

      <div className='bg-white rounded-3xl px-2 py-6 lg:p-0 lg:bg-transparent lg:rounded-none grid grid-cols-1 lg:grid-cols-10 gap-x-8 gap-y-4 pt-4 pb-4 lg:pb-0 mt-2 mb-32 lg:mb-10 shadow-sm lg:shadow-none'>
        {/* Main Content */}
        <div className='lg:col-span-7 col-span-10'>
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
        <div className='col-span-10 lg:col-span-3 flex flex-col'>
          <div className='hidden lg:flex mb-2 lg:mb-4'>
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

          <div className='lg:flex mt-2 lg:mt-4 lg:mx-0 mx-auto w-full'>
            <AboutClient project={project} />
          </div>
        </div>
      </div>

      {/* Mobile Buttons - Sticky Footer (mobile only) */}
      <div className='fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 px-4 py-4 z-[100] lg:hidden drop-shadow-[0_-4px_15px_rgba(0,0,0,0.08)]'>
        <div className='flex justify-between gap-4 w-full'>
          <button
            type='button'
            disabled={isSubmitting}
            onClick={handleCancel}
            className='flex-1 py-3 bg-white border border-[#3A98BB] text-[#222222] font-medium rounded-full text-[14px] disabled:opacity-60'
          >
            Cancel
          </button>
          <button
            type='submit'
            form={PROPOSAL_FORM_ID}
            disabled={isLocked || isSubmitting}
            className='flex-1 py-3 bg-[radial-gradient(circle,#EAF9FF_19%,#CCE7F2_100%)] text-[#035A7A] font-bold rounded-full text-[14px] shadow-sm disabled:opacity-60'
          >
            {isEditMode ? 'Update' : 'Send Proposal'}
          </button>
        </div>
      </div>

      {/* "Proposal Sent!" card: desktop and mobile variants, as in the mock */}
      <ProposalPopUp
        isOpen={isSentOpen}
        onOpenChange={handleSentOpenChange}
        clientName={project.user?.name}
      />
      <ProposalPopUpMobile
        isOpen={isSentOpen}
        onOpenChange={handleSentOpenChange}
        clientName={project.user?.name}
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
