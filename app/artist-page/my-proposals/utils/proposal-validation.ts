import type { ProposalFormErrors } from '../types/proposal-types';

const PROJECT_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ProposalFormValidationInput = {
  coverLetter: string;
  projectId: string;
  amount: number;
  duration: number;
};

export const getProposalFormErrors = ({
  coverLetter,
  projectId,
  amount,
  duration,
}: ProposalFormValidationInput): ProposalFormErrors => {
  const errors: ProposalFormErrors = {};

  if (!coverLetter.trim()) errors.coverLetter = 'Please write a cover letter.';
  if (!PROJECT_ID_PATTERN.test(projectId)) {
    errors.projectId = 'This project has an invalid ID. Return to Jobs and open a project again.';
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Enter an amount greater than zero.';
  }
  if (!Number.isInteger(duration) || duration <= 0) {
    errors.duration = 'Enter a whole number of days greater than zero.';
  }

  return errors;
};
