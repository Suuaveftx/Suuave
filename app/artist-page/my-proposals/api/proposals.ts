import axios from 'axios';
import { apiClient } from '@/lib/axios';
import type {
  Proposal,
  ProposalApiResponse,
  ProposalInput,
  ProposalListParams,
  ProposalListResult,
  UpdateProposalInput,
} from '../types/proposal-types';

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

function unwrapData<T>(response: ProposalApiResponse<T> | T): T {
  if (typeof response === 'object' && response !== null && 'data' in response) {
    return response.data as T;
  }
  return response as T;
}

function preserveResponse<T>(response: ProposalApiResponse<T> | T): ProposalApiResponse<T> {
  if (typeof response === 'object' && response !== null && 'data' in response) {
    return response as ProposalApiResponse<T>;
  }
  return { success: true, message: '', data: response as T };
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
    ProposalApiResponse<ProposalListResult | Proposal[]> & {
      pagination?: ProposalListResult['pagination'];
    }
  >('/proposals/my-proposals', { params });
  const body = response.data;
  const data = unwrapData(body);
  const proposals = Array.isArray(data) ? data : (data?.proposals ?? []);

  const pagination =
    (!Array.isArray(data) ? data?.pagination : undefined) ?? body.pagination ?? {};
  return { proposals, pagination, message: body.message };
}

export async function getProposal(proposalId: string): Promise<Proposal> {
  const response = await apiClient.get<ProposalApiResponse<Proposal> | Proposal>(
    `/proposals/${encodeURIComponent(proposalId)}`
  );
  return unwrapData(response.data);
}

export async function submitProposal(
  input: ProposalInput
): Promise<ProposalApiResponse<SubmitProposalResponse>> {
  const formData = new FormData();
  formData.append('projectId', input.projectId);
  appendProposalFields(formData, input);
  const response = await apiClient.post<ProposalApiResponse<SubmitProposalResponse>>(
    '/proposals',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return preserveResponse(response.data);
}

export async function updateProposal(
  input: UpdateProposalInput
): Promise<ProposalApiResponse<unknown>> {
  const formData = new FormData();
  formData.append('proposalId', input.proposalId);
  appendProposalFields(formData, input);
  input.removeWorkSamples.forEach((url) => formData.append('removeWorkSample', url));
  const response = await apiClient.put<ProposalApiResponse<unknown>>(
    `/proposals/${encodeURIComponent(input.proposalId)}`,
    formData,
    {
    headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return preserveResponse(response.data);
}

export async function withdrawProposal(
  proposalId: string
): Promise<ProposalApiResponse<unknown> | undefined> {
  const response = await apiClient.patch<ProposalApiResponse<unknown> | undefined>(
    `/proposals/${encodeURIComponent(proposalId)}/withdraw`
  );
  return response.data ? preserveResponse(response.data) : undefined;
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
      ''
    );
  }

  if (error instanceof Error) return error.message;
  return '';
}
