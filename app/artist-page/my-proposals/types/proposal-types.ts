export type ProposalStatus =
  | 'pending'
  | 'active'
  | 'withdrawn'
  | 'rejected'
  | 'accepted'
  | string;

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
  status: ProposalStatus;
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
