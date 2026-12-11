// Remembers what the artist last saved / unsaved, and keeps it across page refreshes.
//
// Why: the projects list endpoint can keep returning the OLD isSaved value for a
// while after a save. Without this, a refresh right after saving shows the old
// state until the server catches up. The toggle endpoint's own answer is always
// right, so we keep it here and lay it over whatever the list returns.
//
// Each entry expires after SAVED_OVERRIDE_TTL_MS, so a save made on another device
// is picked up again from the server once the entry is old enough.

export const SAVED_OVERRIDE_TTL_MS = 10 * 60 * 1000;

export type SavedOverride = {
  isSaved: boolean;
  at: number;
};

export type SavedOverrides = Record<string, SavedOverride>;

export type SavedProjectsSlice = {
  savedOverrides: SavedOverrides;
  setSavedOverride: (projectId: string | number, isSaved: boolean) => void;
  restoreSavedOverride: (projectId: string | number, previous?: SavedOverride) => void;
};

type SavedProjectsSliceSetter = (
  partial:
    | Partial<SavedProjectsSlice>
    | ((state: SavedProjectsSlice) => Partial<SavedProjectsSlice>)
) => void;

const isFresh = (override: SavedOverride | undefined, now = Date.now()) =>
  Boolean(override) && now - (override as SavedOverride).at < SAVED_OVERRIDE_TTL_MS;

const pruneExpired = (overrides: SavedOverrides, now = Date.now()): SavedOverrides =>
  Object.fromEntries(
    Object.entries(overrides).filter(([, value]) => isFresh(value, now))
  );

// The remembered value for one project, or undefined when none / expired.
export const getActiveSavedOverride = (
  overrides: SavedOverrides | undefined,
  projectId: string | number | null | undefined
): SavedOverride | undefined => {
  if (!overrides || projectId === null || projectId === undefined) return undefined;
  const override = overrides[String(projectId)];
  return isFresh(override) ? override : undefined;
};

// Lays the remembered values over a list coming from the server.
export const applySavedOverrides = <
  T extends { projectId: string | number; isSaved?: boolean },
>(
  projects: T[],
  overrides: SavedOverrides | undefined
): T[] => {
  if (!overrides || Object.keys(overrides).length === 0) return projects;
  const now = Date.now();
  return projects.map((project) => {
    const override = overrides[String(project.projectId)];
    return isFresh(override, now) && override.isSaved !== project.isSaved
      ? { ...project, isSaved: override.isSaved }
      : project;
  });
};

export const savedProjectsSlice = (
  set: SavedProjectsSliceSetter
): SavedProjectsSlice => ({
  savedOverrides: {},

  setSavedOverride: (projectId, isSaved) =>
    set((state) => ({
      savedOverrides: {
        ...pruneExpired(state.savedOverrides),
        [String(projectId)]: { isSaved, at: Date.now() },
      },
    })),

  // Puts back what was there before a failed save (or removes it if nothing was).
  restoreSavedOverride: (projectId, previous) =>
    set((state) => {
      const next = pruneExpired(state.savedOverrides);
      if (previous) next[String(projectId)] = previous;
      else delete next[String(projectId)];
      return { savedOverrides: next };
    }),
});

// ---------- Selectors ----------
export const selectSavedOverrides = (state: SavedProjectsSlice) => state.savedOverrides;
