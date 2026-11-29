"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useDisclosure } from "@heroui/react";
import { useShallow } from "zustand/react/shallow";
import BtnProposals from "../../../components/BtnProposals";
import AboutClient from "../job-details-page/_components/AboutClient";
import DeleteConfirmationModal from "../../fashion-designers/my-projects/components/DeleteConfirmationModal";
import ProposalActive from "./_components/ProposalActive";
import PageContainer from "../../../components/layout/PageContainer";
import { getProposalApiErrorMessage } from "../my-proposals/api/proposals";
import { useProposal, useWithdrawProposal } from "../my-proposals/queries/proposals.queries";
import { selectProposalActions } from "../my-proposals/store/proposal-slice";
import { useProject } from "@/app/projects/queries/projects.queries";
import { useAppStore } from "@/store";

const ProposalActiveContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const proposalId = searchParams.get("proposalId");

  const proposalQuery = useProposal(proposalId);
  const proposal = proposalQuery.data;
  const projectId = proposal?.project?.projectId ?? proposal?.projectId ?? null;
  const projectQuery = useProject(projectId);
  const project = projectQuery.data;

  const withdrawMutation = useWithdrawProposal();
  const { removeProposal } = useAppStore(useShallow(selectProposalActions));

  const {
    isOpen: isWithdrawModalOpen,
    onOpen: onWithdrawModalOpen,
    onOpenChange: onWithdrawModalOpenChange,
  } = useDisclosure();

  const status = proposal?.status?.toLowerCase() ?? "";
  // Same rules the proposal API enforces: only pending proposals can be edited,
  // pending/active ones can be withdrawn.
  const canEdit = status === "pending";
  const canWithdraw = status === "pending" || status === "active";

  const handleSubmitProposal = () => {
    if (!canEdit || !proposalId) return;
    router.push(`/artist-page/send-proposal?proposalId=${encodeURIComponent(proposalId)}`);
  };

  const confirmWithdrawProposal = () => {
    if (!proposalId) return;
    withdrawMutation.mutate(proposalId, {
      onSuccess: () => {
        if (projectId) removeProposal(projectId);
        router.push("/artist-page/my-proposals?withdrawn=1");
      },
    });
  };

  const handleWithdrawProposal = () => {
    if (canWithdraw) onWithdrawModalOpen();
  };

  if (proposalQuery.isPending && proposalId) {
    return (
      <PageContainer className="pb-20 pt-4 md:pt-7 font-satoshi">
        <div className="animate-pulse space-y-4 mt-8" role="status" aria-label="Loading proposal">
          <div className="h-8 w-64 rounded bg-gray-200" />
          <div className="h-40 rounded-2xl bg-gray-100" />
          <div className="h-80 rounded-2xl bg-gray-100" />
        </div>
      </PageContainer>
    );
  }

  if (!proposalId || proposalQuery.isError || !proposal) {
    return (
      <PageContainer className="pb-20 pt-4 md:pt-7 font-satoshi">
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-bold text-red-900">
            {proposalId ? "We could not load this proposal" : "Proposal not found"}
          </h1>
          {proposalId && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {getProposalApiErrorMessage(proposalQuery.error)}
            </p>
          )}
          <div className="mt-4 flex items-center gap-4">
            {proposalId && (
              <button
                type="button"
                onClick={() => proposalQuery.refetch()}
                className="rounded-full bg-[#035A7A] px-5 py-2 text-sm font-semibold text-white"
              >
                Try again
              </button>
            )}
            <Link
              href="/artist-page/my-proposals"
              className="text-sm font-semibold text-[#035A7A] underline"
            >
              Back to proposals
            </Link>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="pb-20 pt-4 md:pt-7 font-satoshi">
      {/* Mobile Header - outside cards */}
      <div className="flex items-center gap-2 mb-4 lg:hidden">
        <h1 className="text-[20px] font-bold text-[#222222]">Proposal Details</h1>
      </div>

      <div className='bg-white rounded-3xl px-2 py-6 lg:p-0 lg:bg-transparent lg:rounded-none grid grid-cols-1 lg:grid-cols-10 gap-x-8 gap-y-4 pt-4 pb-4 lg:pb-0 mt-2 mb-32 lg:mb-10 shadow-sm lg:shadow-none'>
        {/* Main Content */}
        <div className="lg:col-span-7 col-span-10">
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
        <div className="col-span-10 lg:col-span-3 lg:mt-20 flex flex-col">
          <div className="hidden lg:flex mb-2 lg:mb-4">
            <BtnProposals
              sendText="Edit Proposal"
              saveText="Withdraw Proposal"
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

      {(!canEdit || !canWithdraw) && (
        <p role="status" className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">
          {!canEdit && !canWithdraw
            ? `This proposal is ${status.replace(/_/g, " ")}. It can no longer be edited or withdrawn.`
            : `This proposal is ${status.replace(/_/g, " ")}. It can no longer be edited, but you can still withdraw it.`}
        </p>
      )}

      {withdrawMutation.isError && (
        <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {getProposalApiErrorMessage(withdrawMutation.error)}
        </p>
      )}

      <DeleteConfirmationModal
        isOpen={isWithdrawModalOpen}
        onOpenChange={onWithdrawModalOpenChange}
        onConfirm={confirmWithdrawProposal}
        projectTitle={proposal.project?.title}
        title="Withdraw Proposal?"
        message="Are you sure you want to withdraw your proposal? This action cannot be undone."
        confirmButtonText="Yes"
      />
    </PageContainer>
  );
};

const Page = () => (
  <Suspense fallback={<div className="p-8" role="status">Loading proposal…</div>}>
    <ProposalActiveContent />
  </Suspense>
);

export default Page;
