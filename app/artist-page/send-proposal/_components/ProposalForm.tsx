'use client';

import { useState, type FormEvent } from 'react';
import { Paperclip, X } from 'lucide-react';
import type { Proposal, ProposalProject } from '../../my-proposals/types/proposal-types';

export type ProposalFormValues = {
  coverLetter: string;
  amount: number;
  duration: number;
  workSamples: File[];
  removeWorkSamples: string[];
};

type ProposalFormProps = {
  project: ProposalProject & { description?: string };
  initialProposal?: Proposal;
  isSubmitting: boolean;
  errorMessage?: string;
  isLocked?: boolean;
  onSubmit: (values: ProposalFormValues) => void;
};

const fieldClassName =
  'w-full rounded-lg border border-[#D1D1D1] bg-white px-4 py-3 text-sm text-[#222222] focus:outline-none focus:ring-2 focus:ring-[#3A98BB] disabled:bg-gray-100 disabled:text-gray-500';
const projectIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ProposalForm = ({
  project,
  initialProposal,
  isSubmitting,
  errorMessage,
  isLocked = false,
  onSubmit,
}: ProposalFormProps) => {
  const [coverLetter, setCoverLetter] = useState(initialProposal?.coverLetter ?? '');
  const [amount, setAmount] = useState(
    initialProposal ? String(initialProposal.amount) : ''
  );
  const [duration, setDuration] = useState(
    initialProposal ? String(initialProposal.duration) : ''
  );
  const [workSamples, setWorkSamples] = useState<File[]>([]);
  const [existingSamples, setExistingSamples] = useState(
    initialProposal?.work_sample ?? []
  );
  const [removeWorkSamples, setRemoveWorkSamples] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const parsedAmount = Number(amount);
    const parsedDuration = Number(duration);

    if (coverLetter.trim().length < 100) {
      nextErrors.coverLetter = 'Cover letter must be at least 100 characters.';
    }
    if (!projectIdPattern.test(project.projectId)) {
      nextErrors.projectId =
        'This project has an invalid ID. Return to Jobs and open a project again.';
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      nextErrors.amount = 'Enter an amount greater than zero.';
    }
    if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
      nextErrors.duration = 'Enter a whole number of days greater than zero.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      coverLetter: coverLetter.trim(),
      amount: parsedAmount,
      duration: parsedDuration,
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

  return (
    <div className='flex w-full flex-col gap-4'>
      <section className='rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] px-5 py-6 lg:px-8 lg:py-8'>
        <h2 className='text-lg font-bold text-[#222222]'>Related Project</h2>
        <h3 className='mt-3 font-semibold text-[#222222]'>{project.title}</h3>
        {project.description && (
          <p className='mt-2 whitespace-pre-wrap text-sm leading-6 text-[#767676]'>
            {project.description}
          </p>
        )}
        {errors.projectId && (
          <p role='alert' className='mt-3 text-sm text-red-600'>
            {errors.projectId}
          </p>
        )}
      </section>

      <form
        id='proposal-form'
        onSubmit={handleSubmit}
        noValidate
        className='flex flex-col gap-5 rounded-2xl border border-[#EAEAEA] bg-[#FAFAFA] px-5 py-6 lg:px-8 lg:py-8'
      >
        <h2 className='text-xl font-bold text-[#222222]'>
          {initialProposal ? 'Your Proposal' : 'Write Your Proposal'}
        </h2>

        {isLocked && (
          <p className='rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900'>
            This proposal is {initialProposal?.status.replace(/_/g, ' ')} and can no longer be edited.
          </p>
        )}

        {errorMessage && (
          <p role='alert' className='rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700'>
            {errorMessage}
          </p>
        )}

        <div>
          <label htmlFor='proposal-cover-letter' className='mb-2 block text-sm font-semibold'>
            Cover letter <span aria-hidden='true'>*</span>
          </label>
          <textarea
            id='proposal-cover-letter'
            value={coverLetter}
            onChange={(event) => setCoverLetter(event.target.value)}
            disabled={isLocked || isSubmitting}
            aria-invalid={Boolean(errors.coverLetter)}
            aria-describedby={errors.coverLetter ? 'cover-letter-error' : undefined}
            rows={7}
            minLength={100}
            maxLength={10000}
            className={fieldClassName}
            placeholder='Describe your approach and why you are a good fit for this project.'
          />
          {errors.coverLetter && (
            <p id='cover-letter-error' className='mt-1 text-sm text-red-600'>
              {errors.coverLetter}
            </p>
          )}
          <p className='mt-1 text-right text-xs text-gray-500'>
            {coverLetter.trim().length}/100 characters minimum
          </p>
        </div>

        <div className='grid gap-4 sm:grid-cols-2'>
          <div>
            <label htmlFor='proposal-amount' className='mb-2 block text-sm font-semibold'>
              Proposed amount <span aria-hidden='true'>*</span>
            </label>
            <input
              id='proposal-amount'
              type='number'
              min='0.01'
              step='0.01'
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={isLocked || isSubmitting}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'proposal-amount-error' : undefined}
              className={fieldClassName}
              placeholder='e.g. 150000'
            />
            {errors.amount && (
              <p id='proposal-amount-error' className='mt-1 text-sm text-red-600'>
                {errors.amount}
              </p>
            )}
          </div>

          <div>
            <label htmlFor='proposal-duration' className='mb-2 block text-sm font-semibold'>
              Estimated duration (days) <span aria-hidden='true'>*</span>
            </label>
            <input
              id='proposal-duration'
              type='number'
              min='1'
              step='1'
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              disabled={isLocked || isSubmitting}
              aria-invalid={Boolean(errors.duration)}
              aria-describedby={errors.duration ? 'proposal-duration-error' : undefined}
              className={fieldClassName}
              placeholder='e.g. 5'
            />
            {errors.duration && (
              <p id='proposal-duration-error' className='mt-1 text-sm text-red-600'>
                {errors.duration}
              </p>
            )}
          </div>
        </div>

        <div>
          <p className='mb-1 text-sm font-semibold'>Work samples (optional)</p>
          <p className='mb-3 text-sm text-[#767676]'>
            Upload examples that help the client understand your work.
          </p>
          {!isLocked && (
            <label className='inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#3A98BB] px-4 py-2 text-sm font-semibold text-[#035A7A] hover:bg-[#EAF9FF]'>
              <Paperclip className='h-4 w-4' />
              Add work samples
              <input
                type='file'
                multiple
                onChange={(event) => {
                  addFiles(event.target.files);
                  event.target.value = '';
                }}
                disabled={isSubmitting}
                className='sr-only'
                aria-label='Add work samples'
              />
            </label>
          )}
          <ul className='mt-3 space-y-2'>
            {existingSamples.map((sample) => (
              <li key={sample} className='flex items-center justify-between gap-3 text-sm'>
                <a
                  href={sample}
                  target='_blank'
                  rel='noreferrer'
                  className='min-w-0 truncate text-[#3A98BB] underline'
                >
                  {sample.split('/').pop() || sample}
                </a>
                {!isLocked && (
                  <button
                    type='button'
                    aria-label={`Remove ${sample.split('/').pop() || 'work sample'}`}
                    onClick={() => removeExistingSample(sample)}
                    disabled={isSubmitting}
                    className='rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-red-600'
                  >
                    <X className='h-4 w-4' />
                  </button>
                )}
              </li>
            ))}
            {workSamples.map((file, index) => (
              <li
                key={`${file.name}-${file.lastModified}-${index}`}
                className='flex items-center justify-between gap-3 text-sm'
              >
                <span className='min-w-0 truncate text-[#3A98BB]'>{file.name}</span>
                <button
                  type='button'
                  aria-label={`Remove ${file.name}`}
                  onClick={() =>
                    setWorkSamples((current) => current.filter((_, i) => i !== index))
                  }
                  disabled={isSubmitting}
                  className='rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-red-600'
                >
                  <X className='h-4 w-4' />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {!isLocked && (
          <button
            type='submit'
            disabled={isSubmitting}
            className='w-full rounded-full bg-[#035A7A] px-6 py-3 font-semibold text-white hover:bg-[#024c67] disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit'
          >
            {isSubmitting
              ? 'Sending…'
              : initialProposal
                ? 'Save changes'
                : 'Send proposal'}
          </button>
        )}
      </form>
    </div>
  );
};

export default ProposalForm;
