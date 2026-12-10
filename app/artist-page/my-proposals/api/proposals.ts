import axios from 'axios';
import { apiClient } from '@/lib/axios';
import type {
  Proposal,
  ProposalInput,
  ProposalListParams,
  ProposalListResult,
  UpdateProposalInput,
} from '../types/proposal-types';

type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
};

type SubmitProposalResponse = {
  proposalId: string;
  projectId: string;
  coverLetter: string;
  amount: number;
  duration: number;
  work_sample: string[];
  status: Proposal['status'];
  createdAt: string;
};

function unwrapData<T>(response: ApiEnvelope<T> | T): T {
  if (typeof response === 'object' && response !== null && 'data' in response) {
    return response.data as T;
  }
  return response as T;
}

function appendProposalFields(
  formData: FormData,
  input: Omit<ProposalInput, 'projectId'> | ProposalInput
) {
  formData.append('coverLetter', input.coverLetter);
  formData.append('amount', String(input.amount));
  formData.append('duration', String(input.duration));
  input.workSamples.forEach((file) => formData.append('work_sample', file));
}

export async function listMyProposals(
  params: ProposalListParams
): Promise<ProposalListResult> {
  const response = await apiClient.get<
    ApiEnvelope<ProposalListResult | Proposal[]> & {
      pagination?: ProposalListResult['pagination'];
    }
  >('/proposals/my-proposals', { params });
  const body = response.data;
  const data = unwrapData(body);
  const proposals = Array.isArray(data) ? data : (data?.proposals ?? []);

  const pagination =
    (!Array.isArray(data) ? data?.pagination : undefined) ?? body.pagination ?? {};
  return { proposals, pagination };
}

export async function getProposal(proposalId: string): Promise<Proposal> {
  const response = await apiClient.get<ApiEnvelope<Proposal> | Proposal>(
    `/proposals/${encodeURIComponent(proposalId)}`
  );
  return unwrapData(response.data);
}

export async function submitProposal(
  input: ProposalInput
): Promise<SubmitProposalResponse> {
  const formData = new FormData();
  formData.append('projectId', input.projectId);
  appendProposalFields(formData, input);
  const response = await apiClient.post<ApiEnvelope<SubmitProposalResponse>>(
    '/proposals',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return unwrapData(response.data);
}

export async function updateProposal(input: UpdateProposalInput): Promise<void> {
  const formData = new FormData();
  formData.append('proposalId', input.proposalId);
  appendProposalFields(formData, input);
  input.removeWorkSamples.forEach((url) => formData.append('removeWorkSample', url));
  await apiClient.put(`/proposals/${encodeURIComponent(input.proposalId)}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export async function withdrawProposal(proposalId: string): Promise<void> {
  await apiClient.patch(`/proposals/${encodeURIComponent(proposalId)}/withdraw`);
}

export function getProposalApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const response = error.response?.data;
    const validationMessage = Array.isArray(response?.errors)
      ? response.errors
          .map((item: { message?: string }) => item.message)
          .filter(Boolean)
          .join(' ')
      : '';
    return (
      validationMessage ||
      response?.error ||
      response?.message ||
      error.message ||
      'Unable to complete the proposal request. Please try again.'
    );
  }

  if (error instanceof Error) return error.message;
  return 'Unable to complete the proposal request. Please try again.';
}
