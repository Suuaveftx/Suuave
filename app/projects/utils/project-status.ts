import { ProjectStatus } from '../enums/project-status';
import type { ProjectStatus as ProjectStatusType } from '../enums/project-status';

export type ProjectStatusStyle = {
  label: string;
  color: string;
};

const PROJECT_STATUS_STYLES: Record<ProjectStatusType, ProjectStatusStyle> = {
  [ProjectStatus.open]: { label: 'Active', color: 'text-[#056D16]' },
  [ProjectStatus.inProgress]: { label: 'In progress', color: 'text-[#035A7A]' },
  [ProjectStatus.completed]: { label: 'Completed', color: 'text-[#767676]' },
  [ProjectStatus.cancelled]: { label: 'Cancelled', color: 'text-[#B42318]' },
};

export const getProjectStatusStyle = (status: ProjectStatusType | string | null | undefined) =>
  (status && PROJECT_STATUS_STYLES[status as ProjectStatusType]) ?? {
    label: String(status ?? '').replace(/_/g, ' '),
    color: 'text-[#767676]',
  };

export const getProjectStatusClassName = (status: ProjectStatusType | string) => {
  switch (status) {
    case ProjectStatus.open:
      return 'text-green-700';
    case ProjectStatus.inProgress:
      return 'text-blue-700';
    case ProjectStatus.cancelled:
      return 'text-red-700';
    default:
      return 'text-gray-600';
  }
};

export const getJobStatusStyle = (
  status: ProjectStatusType | string | null | undefined,
  proposalSubmitted: boolean
) => {
  if (proposalSubmitted) {
    return { label: 'Applied', mobile: 'text-[#035A7A]', desktop: 'text-[#035A7A]' };
  }

  const style = getProjectStatusStyle(status);
  const colorByStatus: Record<string, [string, string]> = {
    [ProjectStatus.open]: ['text-[#24B26B]', 'text-[#056D16]'],
    [ProjectStatus.inProgress]: ['text-[#035A7A]', 'text-[#035A7A]'],
    [ProjectStatus.completed]: ['text-[#757575]', 'text-[#757575]'],
    [ProjectStatus.cancelled]: ['text-[#B42318]', 'text-[#B42318]'],
  };
  const [mobile, desktop] = colorByStatus[String(status)] ?? [style.color, style.color];
  return { label: style.label, mobile, desktop };
};
