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

export const projectSlice = (set: ProjectSliceSetter): ProjectSlice => ({
  // Project lists come from the API; never seed the brand dashboard with mock projects.
  projects: [],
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
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, ...updatedProject } : p
      ),
    })),

  deleteProject: (id) =>
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
    })),

  setEditProject: (project) => set({ editProject: project }),
  clearEditProject: () => set({ editProject: null }),
});

// ---------- Selectors ----------
// Keep selectors in the feature slice; components wrap multi-field selectors in useShallow.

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
