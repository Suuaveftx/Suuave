'use client'
import React, { useState } from 'react'
import { Paperclip } from 'lucide-react';
import Link from "next/link";
import { IoMdInformationCircleOutline } from "react-icons/io";
import type { Proposal } from '../../my-proposals/types/proposal-types';
import type { ProjectApiModel } from '@/app/projects/types/project-types';

const CURRENCY_SYMBOLS: Record<string, string> = { NGN: '₦', USD: '$', EUR: '€', GBP: '£' };
const PREVIEW_LENGTH = 120;
const COMMISSION_RATE = 0.1;

// 23-06-2024
const formatPostedDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}-${mm}-${date.getFullYear()}`;
};

const getJobStatus = (status?: string) => {
  switch (status) {
    case 'in_progress':
      return { label: 'In progress', color: 'text-[#035A7A]' };
    case 'completed':
      return { label: 'Completed', color: 'text-[#767676]' };
    case 'cancelled':
      return { label: 'Cancelled', color: 'text-[#B42318]' };
    default:
      return { label: 'Active', color: 'text-[#056D16]' };
  }
};

const fileNameFromUrl = (url: string) => {
  const last = String(url).split('?')[0].split('/').pop() || String(url);
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
};

type ProposalActiveProps = {
  proposal: Proposal;
  project?: ProjectApiModel;
  canEdit?: boolean;
  canWithdraw?: boolean;
  handleSubmitProposal: () => void;
  handleWithdrawProposal: () => void;
};

const ProposalActive = ({
  proposal,
  project,
  canEdit = true,
  canWithdraw = true,
  handleSubmitProposal,
  handleWithdrawProposal,
}: ProposalActiveProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const symbol = CURRENCY_SYMBOLS[project?.currency] ?? '₦';
  const amount = Number(proposal?.amount ?? 0);
  const formattedAmount = `${symbol}${new Intl.NumberFormat('en-NG').format(amount)}`;
  const formattedPayout = `${symbol}${new Intl.NumberFormat('en-NG').format(
    Math.round(amount * (1 - COMMISSION_RATE))
  )}`;
  const duration = Number(proposal?.duration ?? 0);
  const durationText = `${duration} ${duration === 1 ? 'Day' : 'Days'}`;

  const coverLetter = proposal?.coverLetter ?? '';
  const files = Array.isArray(proposal?.work_sample) ? proposal.work_sample : [];

  const jobTitle = project?.title || proposal?.project?.title || 'Project';
  const jobStatus = getJobStatus(project?.status);
  const postedDate = project?.postedAt ? formatPostedDate(project.postedAt) : '—';
  const fullText = project?.description || 'No project brief was provided.';
  const needsPreview = fullText.length > PREVIEW_LENGTH;
  const previewText = fullText.substring(0, PREVIEW_LENGTH);

  const renderFiles = (nameClass: string) =>
    files.length > 0 ? (
      files.map((file, i) => (
        <a
          key={`${file}-${i}`}
          href={file}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2"
        >
          <Paperclip className="text-[#3A98BB] w-4 h-4 shrink-0" />
          <span className={`${nameClass} break-all`}>{fileNameFromUrl(file)}</span>
        </a>
      ))
    ) : (
      <span className="text-sm text-[#767676]">No files attached.</span>
    );

  return (
    <>
      {/* ═══════════════════════════════════════════
          DESKTOP LAYOUT  (lg: and above)
          Original FAFAFA card-based structure
      ═══════════════════════════════════════════ */}
      <div className="hidden lg:flex lg:flex-col gap-4 w-full">

        {/* Desktop heading */}
        <div className="w-full border-b-2 pb-3 mb-2">
          <h4 className="font-bold text-[28px] text-[#444444]">Proposal Details</h4>
        </div>

        {/* Related Job Card */}
        <div className="bg-[#FAFAFA] flex flex-col text-[#222222] px-8 py-8 w-full rounded-2xl border border-[#EAEAEA]">
          <h4 className="font-bold leading-7 text-[18px]">Related Job</h4>
          <div className="flex justify-between mt-4">
            <span className="text-sm text-[#767676]">Posted: {postedDate}</span>
            <div className="flex gap-2 text-sm">
              <span className="text-[#767676]">Job Status:</span>
              <span className={jobStatus.color}>{jobStatus.label}</span>
            </div>
          </div>
          <div className="font-bold text-[#222222] mt-4">{jobTitle}</div>
          <div className="mt-4 text-[#767676] text-sm leading-relaxed">
            {isExpanded || !needsPreview ? fullText : `${previewText}... `}
            {!isExpanded && needsPreview && (
              <span onClick={() => setIsExpanded(true)} className="text-[#3A98BB] cursor-pointer">
                View Post
              </span>
            )}
          </div>
        </div>

        {/* Write Proposal Card */}
        <div className="bg-[#FAFAFA] flex flex-col gap-4 border border-[#EAEAEA] px-8 py-8 rounded-2xl w-full">
          <h4 className="font-bold text-2xl leading-6">Write Proposal</h4>

          {/* Cover Letter */}
          <div className="w-full">
            <label className="block text-[#222222] font-semibold text-base tracking-[0.33px] mb-2">
              Cover Letter
            </label>
            <textarea
              readOnly
              value={coverLetter}
              className="w-full min-h-[180px] px-4 py-4 border border-[#D1D1D1] rounded-lg resize-y focus:outline-none text-sm text-[#222222] bg-white leading-relaxed"
            />
          </div>

          {/* Attachments */}
          <div>
            <h4 className="text-base font-semibold mb-1">Attached Files</h4>
            <span className="text-sm text-[#767676] block mb-3">
              You can upload a sample of your work or projects. This helps to showcase your skill level to the client.
            </span>
            <div className="flex flex-col gap-2">
              {renderFiles("text-[#3A98BB] font-bold text-sm cursor-pointer hover:underline")}
            </div>
          </div>

          {/* Pricing */}
          <div className="flex flex-col gap-2 mt-2">
            <label className="text-base text-[#222222] font-semibold block">
              How Much Are You Charging For This Work?
            </label>
            <div className="flex items-center gap-2 text-sm text-[#767676] mb-1">
              <IoMdInformationCircleOutline color="#878787" />
              <span>10% commission charge applies{' '}
                <Link href="#" className="text-[#3A98BB]">Learn More</Link>
              </span>
            </div>
            <input
              type="text"
              value={formattedAmount}
              readOnly
              className="w-full border border-gray-300 rounded-md px-4 py-3 text-base font-semibold text-[#3A98BB] bg-white outline-none"
            />
            <p className="text-[12px] text-[#3A98BB]">You will receive {formattedPayout} after work is done.</p>
          </div>

          {/* Duration */}
          <div className="flex flex-col gap-2 mt-2">
            <label className="text-base font-semibold block">
              How Long Will It Take You To Complete This Work?
            </label>
            <div className="w-1/2">
              <input
                type="text"
                value={durationText}
                readOnly
                className="w-full border border-gray-300 rounded-md px-4 py-3 text-sm text-[#444444] bg-white outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          MOBILE LAYOUT  (below lg)
          Matches the mobile mockup design
      ═══════════════════════════════════════════ */}
      <div className="flex flex-col gap-6 w-full px-4 lg:hidden pb-[120px] mt-4">

        {/* Related Job */}
        <div className="flex flex-col gap-2">
          <h2 className="text-[16px] font-bold text-[#111111]">Related Job</h2>
          <div className="border border-gray-100 rounded-2xl bg-white w-full p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="text-gray-500">Posted : {postedDate}</span>
              <span className="text-gray-500">Job Status : <span className={jobStatus.color}>{jobStatus.label}</span></span>
            </div>
            <h3 className="text-[14px] font-bold text-[#111111]">{jobTitle}</h3>
            <p className="text-[13px] text-gray-500 leading-snug">
              {isExpanded || !needsPreview ? fullText : `${previewText}... `}
              {!isExpanded && needsPreview && (
                <span onClick={() => setIsExpanded(true)} className="text-[#3A98BB] cursor-pointer ml-1">
                  View Post
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Write Proposal */}
        <div className="flex flex-col gap-4">
          <h2 className="text-[16px] font-bold text-[#111111]">Write Proposal</h2>

          <div className="flex flex-col gap-2">
            <h3 className="text-[14px] font-bold text-[#111111]">Cover Letter</h3>
            <div className="rounded-xl bg-[#F8F9FA] border border-gray-100 w-full overflow-hidden">
              <textarea
                readOnly
                value={coverLetter}
                className="w-full min-h-[140px] px-4 py-4 resize-none focus:outline-none bg-transparent text-[13px] text-[#444444] leading-[1.6]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            <h3 className="text-[14px] font-bold text-[#111111]">Attachments</h3>
            <p className="text-[12px] text-gray-500 mb-1 leading-snug">You can upload sample of your work or projects to help showcase your skill level to the client.</p>
            <div className="flex flex-col gap-2 mt-1">
              {renderFiles("text-[#3A98BB] text-[13px] cursor-pointer hover:underline font-bold")}
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-2">
            <h3 className="text-[14px] font-bold text-[#111111]">How Much Are You Charging For This Work?</h3>
            <div className="flex items-center gap-1 mb-1">
              <IoMdInformationCircleOutline className="w-4 h-4 text-gray-500" />
              <p className="text-[12px] text-gray-500">10% commission charge applies <span className="text-[#3A98BB] cursor-pointer">Learn More</span></p>
            </div>
            <input
              type="text"
              value={formattedAmount}
              readOnly
              className="w-full border border-gray-200 rounded-md px-[10px] py-[13px] text-[14px] shadow-sm font-semibold text-[#3A98BB] bg-white outline-none"
            />
          </div>

          <div className="flex flex-col gap-2 mt-2">
            <h3 className="text-[14px] font-bold text-[#111111]">How Long Will It Take You To Complete This Work?</h3>
            <input
              type="text"
              value={durationText}
              readOnly
              className="w-full border border-gray-200 rounded-md px-[13px] py-[13px] shadow-sm text-[14px] text-[#444444] bg-white outline-none"
            />
          </div>
        </div>
      </div>

      {/* Mobile Buttons - Sticky Footer */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 px-4 py-4 z-[100] lg:hidden drop-shadow-[0_-4px_15px_rgba(0,0,0,0.08)]">
        <div className="flex justify-between gap-4 w-full">
          <button
            disabled={!canWithdraw}
            className="flex-1 py-3 bg-white border border-[#3A98BB] text-[#222222] font-medium rounded-full text-[14px] disabled:opacity-50"
            onClick={handleWithdrawProposal}
          >
            Withdraw
          </button>
          <button
            disabled={!canEdit}
            onClick={handleSubmitProposal}
            className="flex-1 py-3 bg-[radial-gradient(circle,#EAF9FF_19%,#CCE7F2_100%)] text-[#035A7A] font-bold rounded-full text-[14px] shadow-sm disabled:opacity-50"
          >
            Edit Proposal
          </button>
        </div>
      </div>
    </>
  )
}

export default ProposalActive
