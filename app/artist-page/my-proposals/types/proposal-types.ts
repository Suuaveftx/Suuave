import type { ProjectApiModel } from '@/app/projects/types/project-types';
import type { ProposalStatusValue } from '../enums/proposal-status';

export type { ProposalStatusValue as ProposalStatus } from '../enums/proposal-status';

export type ProposalFormValues = {
  coverLetter: string;
  amount: number;
  duration: number;
  workSamples: File[];
  removeWorkSamples: string[];
};

export type ProposalFormErrors = Partial<Record<'coverLetter' | 'projectId' | 'amount' | 'duration', string>>;

export type ProposalFormProps = {
  project: ProjectApiModel;
  initialProposal?: Proposal;
  isSubmitting: boolean;
  errorMessage?: string;
  isLocked?: boolean;
  onSubmit: (values: ProposalFormValues) => void;
};

export type ProposalProject = {
  projectId: string;
  title: string;
  clientName?: string;
  clientImage?: string;
};

export type Proposal = {
  id: string;
  proposalId?: string;
  projectId?: string;
  coverLetter: string;
  amount: number;
  duration: number;
  work_sample: string[];
  status: ProposalStatusValue;
  createdAt: string;
  project: ProposalProject;
};

export type ProposalPagination = {
  currentPage?: number;
  limit?: number;
  totalProjects?: number;
  totalProposals?: number;
  totalItems?: number;
  total?: number;
  totalPages?: number;
};

export type ProposalListResult = {
  proposals: Proposal[];
  pagination: ProposalPagination;
  message?: string;
};

export type ProposalApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type ProposalSort = 'newest' | 'oldest';

export type ProposalListParams = {
  page: number;
  limit: number;
  sort: ProposalSort;
};

export type ProposalInput = {
  projectId: string;
  coverLetter: string;
  amount: number;
  duration: number;
  workSamples: File[];
};

export type UpdateProposalInput = Omit<ProposalInput, 'projectId'> & {
  proposalId: string;
  removeWorkSamples: string[];
};
