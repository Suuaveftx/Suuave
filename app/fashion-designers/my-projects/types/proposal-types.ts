export type BrandProjectProposal = {
  id: string;
  coverLetter: string;
  amount: number;
  duration: number;
  status: string;
  createdAt: string;
  skills?: string[];
  workSamples?: string[];
  artist: {
    id: string;
    name: string;
    username?: string;
    image?: string | null;
    rating?: number | null;
    location?: string | null;
    bio?: string | null;
    skills?: string[];
    verified?: boolean;
    totalContracts?: number;
  };
  project?: {
    projectId: string;
    title: string;
  };
};

export type ProjectProposalsResponse = {
  success: boolean;
  message: string;
  data: { proposals: BrandProjectProposal[] };
};

export type BrandProposalResponse = {
  success: boolean;
  message: string;
  data: BrandProjectProposal;
};
