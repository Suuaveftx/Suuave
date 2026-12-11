import type { Project } from '../types/project-types';

export type ProjectSlice = {
  projects: Project[];
  editProject: Project | null;
  addProject: (
    project: Omit<Project, 'id' | 'date' | 'status' | 'proposals' | 'replies' | 'hired'>
  ) => void;
  updateProject: (id: number, project: Partial<Project>) => void;
  deleteProject: (id: number) => void;
  setEditProject: (project: Project | null) => void;
  clearEditProject: () => void;
};

type ProjectSliceSetter = (
  partial: Partial<ProjectSlice> | ((state: ProjectSlice) => Partial<ProjectSlice>)
) => void;

const createMockProject = (id: number): Project => ({
  id,
  title: 'Modern Fashion Attire Illustration Classic....',
  date: '25-06-2024',
  status: 'Active',
  proposals: 3,
  replies: 0,
  hired: 0,
});

export const projectSlice = (set: ProjectSliceSetter): ProjectSlice => ({
  projects: [
    {
      ...createMockProject(1),
      title: 'Modern Fashion Attire Illustration Classic .....',
    },
    createMockProject(2),
    createMockProject(3),
    createMockProject(4),
    createMockProject(5),
  ],
  editProject: null,

  addProject: (project) =>
    set((state) => ({
      projects: [
        ...state.projects,
        {
          ...project,
          id: Date.now(),
          date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'),
          status: 'Active',
          proposals: 0,
          replies: 0,
          hired: 0,
        } as Project,
      ],
    })),

  updateProject: (id, updatedProject) =>
    set((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, ...updatedProject } : p)),
    })),

  deleteProject: (id) =>
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
    })),

  setEditProject: (project) => set({ editProject: project }),
  clearEditProject: () => set({ editProject: null }),
});

// ---------- Selectors ----------
// Single value: useAppStore(selectProjects).
// Multiple fields: wrap in useShallow at the call site, e.g.
//   const { updateProject, editProject } = useAppStore(useShallow(selectProjectEditor));
// (useShallow is a hook, so it cannot be called at module level.)

export const selectProjects = (state: ProjectSlice) => state.projects;

export const selectProjectEditor = (state: ProjectSlice) => ({
  clearEditProject: state.clearEditProject,
  editProject: state.editProject,
  updateProject: state.updateProject,
});

export const selectProjectManagement = (state: ProjectSlice) => ({
  deleteProject: state.deleteProject,
  projects: state.projects,
  setEditProject: state.setEditProject,
});

// Reads the proposal state that the job details page shows next to a project.
type ProjectProposalState = {
  activeProposals: Record<string, unknown>;
  proposalActive: boolean;
};

export const selectProjectProposalState = (state: ProjectProposalState) => ({
  activeProposals: state.activeProposals,
  proposalActive: state.proposalActive,
});
