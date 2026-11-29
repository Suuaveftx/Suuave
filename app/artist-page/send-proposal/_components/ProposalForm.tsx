'use client';

import { useState, type FormEvent } from 'react';
import { Paperclip, X } from 'lucide-react';
import Link from 'next/link';
import { Input } from '@heroui/react';
import { IoMdInformationCircleOutline } from 'react-icons/io';
import type { Proposal } from '../../my-proposals/types/proposal-types';
import type { ProjectApiModel } from '@/app/projects/types/project-types';

export type ProposalFormValues = {
  coverLetter: string;
  amount: number;
  duration: number;
  workSamples: File[];
  removeWorkSamples: string[];
};

// The sidebar / sticky-footer buttons on the page submit this form by id.
export const PROPOSAL_FORM_ID = 'proposal-form';

type ProposalFormProps = {
  project: ProjectApiModel;
  initialProposal?: Proposal;
  isSubmitting: boolean;
  errorMessage?: string;
  isLocked?: boolean;
  onSubmit: (values: ProposalFormValues) => void;
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  NGN: '₦',
  USD: '$',
  EUR: '€',
  GBP: '£',
};
const PREVIEW_LENGTH = 120;
const COMMISSION_RATE = 0.1;
const projectIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

const ProposalForm = ({
  project,
  initialProposal,
  isSubmitting,
  errorMessage,
  isLocked = false,
  onSubmit,
}: ProposalFormProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [coverLetter, setCoverLetter] = useState(initialProposal?.coverLetter ?? '');
  const [amount, setAmount] = useState(
    initialProposal ? String(initialProposal.amount) : ''
  );
  const [days, setDays] = useState(
    initialProposal && Number(initialProposal.duration) > 0
      ? Number(initialProposal.duration)
      : 1
  );
  const [workSamples, setWorkSamples] = useState<File[]>([]);
  const [existingSamples, setExistingSamples] = useState(
    initialProposal?.work_sample ?? []
  );
  const [removeWorkSamples, setRemoveWorkSamples] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isDisabled = isLocked || isSubmitting;
  const symbol = CURRENCY_SYMBOLS[project.currency] ?? '₦';
  const parsedAmount = Number(amount);
  const payout =
    Number.isFinite(parsedAmount) && parsedAmount > 0
      ? Math.round(parsedAmount * (1 - COMMISSION_RATE))
      : 0;
  const formattedPayout = `${symbol}${new Intl.NumberFormat('en-NG').format(payout)}`;

  const jobStatus = getJobStatus(project.status);
  const postedDate = project.postedAt ? formatPostedDate(project.postedAt) : '—';
  const fullText = project.description || 'No project brief was provided.';
  const needsPreview = fullText.length > PREVIEW_LENGTH;
  const previewText = fullText.substring(0, PREVIEW_LENGTH);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isDisabled) return;
    const nextErrors: Record<string, string> = {};

    if (!coverLetter.trim()) {
      nextErrors.coverLetter = 'Please write a cover letter.';
    }
    if (!projectIdPattern.test(project.projectId)) {
      nextErrors.projectId =
        'This project has an invalid ID. Return to Jobs and open a project again.';
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Enter an amount greater than zero.';
    }
    if (!Number.isInteger(days) || days <= 0) {
      nextErrors.duration = 'Enter a whole number of days greater than zero.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      coverLetter: coverLetter.trim(),
      amount: parsedAmount,
      duration: days,
      workSamples,
      removeWorkSamples,
    });
  };

  const addFiles = (files: FileList | null) => {
    if (files) setWorkSamples((current) => [...current, ...Array.from(files)]);
  };

  const removeExistingSample = (sample: string) => {
    setExistingSamples((current) => current.filter((item) => item !== sample));
    setRemoveWorkSamples((current) =>
      current.includes(sample) ? current : [...current, sample]
    );
  };

  const fileNameClass =
    'min-w-0 break-all text-[#3A98BB] text-[13px] lg:text-sm lg:font-bold cursor-pointer hover:underline';
  const removeBtnClass =
    'shrink-0 rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-red-600';

  return (
    <div className='flex w-full flex-col gap-6 lg:gap-4'>
      {/* ───────── Related Job ───────── */}
      <section className='flex flex-col gap-2 lg:gap-0'>
        <h2 className='text-[16px] font-bold text-[#111111] lg:hidden'>Related Job</h2>
        <div className='flex w-full flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-5 text-[#222222] lg:gap-0 lg:border-[#EAEAEA] lg:bg-[#FAFAFA] lg:px-8 lg:py-8'>
          <h4 className='hidden text-[18px] font-bold leading-7 lg:block'>Related Job</h4>
          <div className='flex items-center justify-between text-[11px] font-medium lg:mt-4 lg:items-stretch lg:text-sm lg:font-normal'>
            <span className='text-gray-500 lg:text-[#767676]'>Posted: {postedDate}</span>
            <div className='flex gap-2'>
              <span className='text-gray-500 lg:text-[#767676]'>Job Status:</span>
              <span className={jobStatus.color}>{jobStatus.label}</span>
            </div>
          </div>
          <h3 className='text-[14px] font-bold text-[#111111] lg:mt-4 lg:text-base lg:text-[#222222]'>
            {project.title}
          </h3>
          <p className='whitespace-pre-wrap text-[13px] leading-snug text-gray-500 lg:mt-4 lg:text-sm lg:leading-relaxed lg:text-[#767676]'>
            {isExpanded || !needsPreview ? fullText : `${previewText}... `}
            {!isExpanded && needsPreview && (
              <span
                onClick={() => setIsExpanded(true)}
                className='ml-1 cursor-pointer text-[#3A98BB] lg:ml-0'
              >
                View Post
              </span>
            )}
          </p>
          {errors.projectId && (
            <p role='alert' className='text-sm text-red-600'>
              {errors.projectId}
            </p>
          )}
        </div>
      </section>

      {/* ───────── Write Proposal ───────── */}
      <form
        id={PROPOSAL_FORM_ID}
        onSubmit={handleSubmit}
        noValidate
        className='flex w-full flex-col gap-4 lg:rounded-2xl lg:border lg:border-[#EAEAEA] lg:bg-[#FAFAFA] lg:px-8 lg:py-8'
      >
        <h2 className='text-[16px] font-bold text-[#111111] lg:text-2xl lg:leading-6 lg:text-[#222222]'>
          Write Proposal
        </h2>

        {isLocked && (
          <p className='rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900'>
            This proposal is {initialProposal?.status.replace(/_/g, ' ')} and can no
            longer be edited.
          </p>
        )}

        {errorMessage && (
          <p
            role='alert'
            className='rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700'
          >
            {errorMessage}
          </p>
        )}

        {/* Cover Letter */}
        <div className='flex w-full flex-col gap-2 lg:block'>
          <label
            htmlFor='proposal-cover-letter'
            className='text-[14px] font-bold text-[#111111] lg:mb-2 lg:block lg:text-base lg:font-semibold lg:tracking-[0.33px] lg:text-[#222222]'
          >
            Cover Letter
          </label>
          <textarea
            id='proposal-cover-letter'
            value={coverLetter}
            onChange={(event) => setCoverLetter(event.target.value)}
            disabled={isDisabled}
            aria-invalid={Boolean(errors.coverLetter)}
            aria-describedby={errors.coverLetter ? 'cover-letter-error' : undefined}
            maxLength={10000}
            placeholder='Describe your approach and why you are a good fit for this project.'
            className='min-h-[140px] w-full resize-none rounded-xl border border-gray-100 bg-[#F8F9FA] px-4 py-4 text-[13px] leading-[1.6] text-[#444444] focus:outline-none disabled:bg-gray-100 disabled:text-gray-500 lg:min-h-[180px] lg:resize-y lg:rounded-lg lg:border-[#D1D1D1] lg:bg-white lg:text-sm lg:leading-relaxed lg:text-[#222222] lg:focus:ring-2 lg:focus:ring-[#3A98BB]'
          />
          {errors.coverLetter && (
            <p id='cover-letter-error' className='mt-1 text-sm text-red-600'>
              {errors.coverLetter}
            </p>
          )}
        </div>

        {/* Attached Files */}
        <div className='mt-1 flex flex-col gap-2 lg:mt-0 lg:block'>
          <h4 className='text-[14px] font-bold text-[#111111] lg:mb-1 lg:text-base lg:font-semibold lg:text-[#222222]'>
            Attached Files
          </h4>
          <p className='mb-1 text-[12px] leading-snug text-gray-500 lg:mb-3 lg:block lg:text-sm lg:leading-normal lg:text-[#767676]'>
            You can upload a sample of your work or projects. This helps to showcase your
            skill level to the client.
          </p>
          {!isLocked && (
            <label className='mb-1 flex w-fit cursor-pointer items-center gap-2 lg:mb-3'>
              <Paperclip className='h-4 w-4 text-[#3A98BB]' />
              <span className='text-[13px] font-medium text-[#3A98BB] hover:underline lg:text-sm'>
                Upload file
              </span>
              <input
                type='file'
                multiple
                onChange={(event) => {
                  addFiles(event.target.files);
                  event.target.value = '';
                }}
                disabled={isSubmitting}
                className='sr-only'
                aria-label='Upload work samples'
              />
            </label>
          )}
          <div className='mt-1 flex flex-col gap-2 lg:mt-0'>
            {existingSamples.map((sample) => (
              <div key={sample} className='flex items-center gap-2'>
                <Paperclip className='h-4 w-4 shrink-0 text-[#3A98BB]' />
                <a
                  href={sample}
                  target='_blank'
                  rel='noreferrer'
                  className={fileNameClass}
                >
                  {fileNameFromUrl(sample)}
                </a>
                {!isLocked && (
                  <button
                    type='button'
                    aria-label={`Remove ${fileNameFromUrl(sample)}`}
                    onClick={() => removeExistingSample(sample)}
                    disabled={isSubmitting}
                    className={removeBtnClass}
                  >
                    <X className='h-4 w-4' />
                  </button>
                )}
              </div>
            ))}
            {workSamples.map((file, index) => (
              <div
                key={`${file.name}-${file.lastModified}-${index}`}
                className='flex items-center gap-2'
              >
                <Paperclip className='h-4 w-4 shrink-0 text-[#3A98BB]' />
                <span className={fileNameClass}>{file.name}</span>
                <button
                  type='button'
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    setWorkSamples((current) => current.filter((_, i) => i !== index))
                  }
                  disabled={isSubmitting}
                  className={removeBtnClass}
                >
                  <X className='h-4 w-4' />
                </button>
              </div>
            ))}
            {existingSamples.length === 0 && workSamples.length === 0 && isLocked && (
              <span className='text-sm text-[#767676]'>No files attached.</span>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className='mt-2 flex flex-col gap-2'>
          <label
            htmlFor='proposal-amount'
            className='block text-[14px] font-bold text-[#111111] lg:text-base lg:font-semibold lg:text-[#222222]'
          >
            How Much Are You Charging For This Work?
          </label>
          <div className='mb-1 flex items-center gap-1 text-[12px] text-gray-500 lg:gap-2 lg:text-sm lg:text-[#767676]'>
            <IoMdInformationCircleOutline className='h-4 w-4 text-[#878787]' />
            <span>
              10% commission charge applies{' '}
              <Link href='#' className='text-[#3A98BB]'>
                Learn More
              </Link>
            </span>
          </div>
          <div className='relative w-full'>
            <span className='pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 select-none text-[14px] font-medium text-[#222222] lg:text-[15px]'>
              {symbol}
            </span>
            <Input
              id='proposal-amount'
              type='number'
              min={0.01}
              step={0.01}
              value={amount}
              onValueChange={setAmount}
              isDisabled={isDisabled}
              aria-invalid={Boolean(errors.amount)}
              variant='bordered'
              radius='md'
              placeholder='e.g. 150000'
              classNames={{
                input: 'font-semibold text-[14px] lg:text-[15px] lg:text-[#3A98BB] pl-6',
                inputWrapper:
                  'border-gray-200 lg:border-gray-300 bg-white shadow-sm lg:shadow-none h-[48px]',
              }}
            />
          </div>
          {errors.amount && <p className='text-sm text-red-600'>{errors.amount}</p>}
          <p className='hidden text-[12px] text-[#3A98BB] lg:block'>
            You will receive {formattedPayout} after work is done.
          </p>
        </div>

        {/* Duration */}
        <div className='mt-2 flex flex-col gap-2'>
          <span className='block text-[14px] font-bold text-[#111111] lg:text-base lg:font-semibold lg:text-[#222222]'>
            How Long Will It Take You To Complete This Work?
          </span>
          <div className='flex h-[48px] w-full items-center overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm focus-within:border-[#3A98BB] lg:w-1/2 lg:border-gray-300 lg:shadow-none'>
            <span className='flex-1 pl-4 text-[14px] text-[#767676] lg:text-[15px]'>
              {days} {days === 1 ? 'day' : 'days'}
            </span>
            <div className='flex h-full flex-col border-l border-gray-100 lg:border-gray-200'>
              <button
                type='button'
                aria-label='Increase duration'
                disabled={isDisabled}
                onClick={() => setDays((d) => d + 1)}
                className='flex flex-1 items-center justify-center border-b border-gray-100 px-3 text-gray-500 transition-colors hover:bg-[#EAF9FF] hover:text-[#3A98BB] disabled:opacity-50 lg:border-gray-200'
              >
                <svg className='h-3 w-3' fill='currentColor' viewBox='0 0 20 20'>
                  <path
                    fillRule='evenodd'
                    d='M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z'
                    clipRule='evenodd'
                  />
                </svg>
              </button>
              <button
                type='button'
                aria-label='Decrease duration'
                disabled={isDisabled}
                onClick={() => setDays((d) => Math.max(1, d - 1))}
                className='flex flex-1 items-center justify-center px-3 text-gray-500 transition-colors hover:bg-[#EAF9FF] hover:text-[#3A98BB] disabled:opacity-50'
              >
                <svg className='h-3 w-3' fill='currentColor' viewBox='0 0 20 20'>
                  <path
                    fillRule='evenodd'
                    d='M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z'
                    clipRule='evenodd'
                  />
                </svg>
              </button>
            </div>
          </div>
          {errors.duration && <p className='text-sm text-red-600'>{errors.duration}</p>}
        </div>
      </form>
    </div>
  );
};

export default ProposalForm;
