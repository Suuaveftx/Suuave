'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { Pagination } from '@heroui/react';
import { FaBookmark, FaRegBookmark, FaShareAlt } from 'react-icons/fa';
import { FaRegClock } from 'react-icons/fa6';
import { HiOutlineCash } from 'react-icons/hi';
import { FiPlus } from 'react-icons/fi';
import {
  useAllProjects,
  useProjects,
  useToggleSaveProject,
} from '@/app/projects/queries/projects.queries';
import { getProjectApiErrorMessage } from '@/app/projects/api/projects';
import {
  formatProjectBudgetWithSymbol,
  formatProjectTimeline,
} from '@/app/projects/utils/project-formatters';
import type { ProjectFilter } from '@/app/projects/types/project-types';
import { useAppStore } from '@/store';
import {
  applySavedOverrides,
  selectSavedOverrides,
} from '@/app/projects/slice/saved-projects-slice';
import { useAppliedProjectIds } from '../../my-proposals/hooks/use-applied-project-ids';

const FILTERS: { value: ProjectFilter; label: string }[] = [
  { value: 'recently', label: 'Recently' },
];

const getStatusClassName = (status) => {
  switch (status) {
    case 'open':
      return 'text-green-700';
    case 'in_progress':
      return 'text-blue-700';
    case 'completed':
      return 'text-gray-600';
    case 'cancelled':
      return 'text-red-700';
    default:
      return 'text-gray-600';
  }
};

const getStatusLabel = (status) => {
  if (status === 'open') return 'Active';
  return String(status ?? '').replace(/_/g, ' ');
};

const PAGE_SIZE = 10;
const DESCRIPTION_PREVIEW_CHARS = 250;

const TIME_UNITS: [string, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

const timeAgo = (value?: string) => {
  const date = new Date(value ?? '');
  if (Number.isNaN(date.getTime())) return '';
  const seconds = Math.max(0, (Date.now() - date.getTime()) / 1000);
  for (const [name, size] of TIME_UNITS) {
    if (seconds >= size) {
      const count = Math.floor(seconds / size);
      return `Posted ${count} ${name}${count > 1 ? 's' : ''} ago`;
    }
  }
  return 'Posted just now';
};

// Proposals icon from the design: a rounded panel with a second layer peeking out
// behind it (top and right edge) and small bars inside.
const ProposalsIcon = ({ className = '' }: { className?: string }) => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.5'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    className={className}
  >
    <rect x='2.5' y='8.5' width='15' height='11.5' rx='2' />
    <path d='M6.5 5.5H19a2 2 0 0 1 2 2V16' />
    <path d='M6.25 17v-1.75M9 17v-4M11.75 17v-2.75M14.5 17v-5' />
  </svg>
);

// Mirrors the real project card so nothing jumps when the data arrives.
const ProjectCardSkeleton = () => (
  <div className='flex h-full animate-pulse flex-col rounded-2xl border border-[#EAEAEA] bg-white px-4 py-4 shadow-sm'>
    <div className='h-3 w-24 rounded bg-gray-200' />
    <div className='mt-3 h-5 w-3/4 rounded bg-gray-200' />
    <div className='mt-2 h-4 w-28 rounded bg-gray-200' />
    <div className='mt-4 space-y-2'>
      <div className='h-4 w-full rounded bg-gray-200' />
      <div className='h-4 w-full rounded bg-gray-200' />
      <div className='h-4 w-2/3 rounded bg-gray-200' />
    </div>
    <div className='mt-4 flex flex-wrap gap-3'>
      <div className='h-9 w-24 rounded-full bg-gray-200' />
      <div className='h-9 w-28 rounded-full bg-gray-200' />
      <div className='h-9 w-20 rounded-full bg-gray-200' />
    </div>
    <div className='mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-5'>
      <div className='h-5 w-32 rounded bg-gray-200' />
      <div className='h-5 w-36 rounded bg-gray-200' />
      <div className='h-5 w-28 rounded bg-gray-200' />
    </div>
  </div>
);

const ProjectPage = ({ search = '' }) => {
  const router = useRouter();
  const [filter, setFilter] = useState<ProjectFilter>('recently');
  const [page, setPage] = useState(1);
  const isSavedTab = filter === 'saved';

  // Paged list for the Recently tab (limit must be <= 50)
  const projectsQuery = useProjects({
    page,
    limit: PAGE_SIZE,
    filter: isSavedTab ? 'recently' : filter,
    search: search.trim() || undefined,
  });
  // Every project (all pages) -> used for the Saved tab and the Saved (n) count
  const allProjectsQuery = useAllProjects({ filter: 'recently' });
  const saveMutation = useToggleSaveProject();
  // Projects this artist has already sent a proposal to.
  const appliedProjectIds = useAppliedProjectIds();
  // Projects whose save/unsave request is still running. Only that project's
  // bookmark ignores extra clicks (the endpoint is a toggle); every other card
  // stays clickable, so saving and unsaving feels instant.
  const inFlightSaves = useRef<Set<string>>(new Set());

  const toggleSave = async (projectId: string) => {
    const key = String(projectId);
    if (inFlightSaves.current.has(key)) return;
    inFlightSaves.current.add(key);
    try {
      await saveMutation.mutateAsync(projectId);
    } catch {
      // the error message is shown below through saveMutation.error
    } finally {
      inFlightSaves.current.delete(key);
    }
  };

  // What the artist last saved/unsaved is laid over the server list, so a refresh
  // right after saving does not show the old state while the server catches up.
  const savedOverrides = useAppStore(selectSavedOverrides);
  const allProjects = useMemo(
    () => applySavedOverrides(allProjectsQuery.data?.projects ?? [], savedOverrides),
    [allProjectsQuery.data, savedOverrides]
  );
  const pagedProjects = useMemo(
    () => applySavedOverrides(projectsQuery.data?.projects ?? [], savedOverrides),
    [projectsQuery.data, savedOverrides]
  );

  const savedProjects = allProjects.filter((project) => project.isSaved);
  const savedCount = savedProjects.length;

  const searchTerm = search.trim().toLowerCase();
  const savedVisible = searchTerm
    ? savedProjects.filter((project) =>
        `${project.title} ${project.description ?? ''}`.toLowerCase().includes(searchTerm)
      )
    : savedProjects;

  // Saved tab: paginate the saved list in the browser, 10 per page
  const savedTotalPages = Math.max(1, Math.ceil(savedVisible.length / PAGE_SIZE));
  const savedPage = Math.min(page, savedTotalPages);
  const savedPageItems = savedVisible.slice(
    (savedPage - 1) * PAGE_SIZE,
    savedPage * PAGE_SIZE
  );

  const visibleProjects = isSavedTab ? savedPageItems : pagedProjects;
  const pagination = isSavedTab
    ? {
        currentPage: savedPage,
        totalPages: savedTotalPages,
        totalProjects: savedVisible.length,
      }
    : projectsQuery.data?.pagination;
  const isPageLoading = !isSavedTab && projectsQuery.isFetching;

  // The query that drives loading / error UI for the active tab
  const activeQuery = isSavedTab ? allProjectsQuery : projectsQuery;

  useEffect(() => {
    setPage(1);
  }, [search]);

  const changeFilter = (nextFilter: ProjectFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };

  const changePage = (nextPage) => {
    if (isPageLoading) return;
    setPage(Math.min(Math.max(1, nextPage), pagination?.totalPages ?? nextPage));
  };

  const shareProject = async (projectId, title) => {
    const url = `${window.location.origin}/artist-page/job-details-page?id=${encodeURIComponent(projectId)}`;
    if (navigator.share) {
      await navigator.share({ title, url });
      return;
    }

    await navigator.clipboard.writeText(url);
  };

  const queryError = activeQuery.error;
  const statusCode = axios.isAxiosError(queryError)
    ? queryError.response?.status
    : undefined;
  const isPermissionDenied = statusCode === 401 || statusCode === 403;
  const isUnavailable = statusCode >= 500;
  const saveErrorStatus = axios.isAxiosError(saveMutation.error)
    ? saveMutation.error.response?.status
    : undefined;
  const saveErrorMessage =
    saveErrorStatus === 401
      ? 'Please sign in with an artist account to save projects.'
      : saveErrorStatus === 403
        ? 'Only artist accounts can save projects.'
        : getProjectApiErrorMessage(saveMutation.error);

  return (
    <section className='w-full max-w-full overflow-x-hidden pb-6'>
      <div className='flex flex-wrap items-center justify-between gap-4 border-b mb-4'>
        <div className='flex gap-4' role='tablist' aria-label='Project filters'>
          {[
            ...FILTERS,
            {
              value: 'saved' as const,
              label: allProjectsQuery.isSuccess ? `Saved (${savedCount})` : 'Saved',
            },
          ].map(({ value, label }) => (
            <button
              key={value}
              type='button'
              role='tab'
              aria-selected={filter === value}
              onClick={() => changeFilter(value)}
              className={`px-1 py-2 ${
                filter === value
                  ? 'text-[#3A98BB] font-bold border-b-[3px] border-[#3A98BB]'
                  : 'text-gray-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeQuery.isPending ? (
        <div
          className='grid grid-cols-1 gap-4 lg:grid-cols-2'
          aria-label='Loading projects'
        >
          {Array.from({ length: 6 }, (_, index) => (
            <ProjectCardSkeleton key={index} />
          ))}
        </div>
      ) : activeQuery.isError ? (
        <div className='rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center'>
          <h2 className='font-semibold text-[#222222]'>
            {isPermissionDenied
              ? 'You do not have permission to browse projects'
              : isUnavailable
                ? 'Projects are temporarily unavailable'
                : 'We could not load projects'}
          </h2>
          <p className='mt-2 text-sm text-gray-600'>
            {getProjectApiErrorMessage(queryError)}
          </p>
          {!isPermissionDenied && (
            <button
              type='button'
              onClick={() => activeQuery.refetch()}
              className='mt-4 rounded-full bg-[#035A7A] px-5 py-2 text-sm font-semibold text-white'
            >
              Try again
            </button>
          )}
        </div>
      ) : visibleProjects.length === 0 ? (
        <div className='rounded-2xl border border-[#EAEAEA] bg-white px-6 py-14 text-center'>
          <h2 className='font-semibold text-[#222222]'>No projects found</h2>
          <p className='mt-2 text-sm text-gray-500'>
            Try a different search or filter to find projects.
          </p>
        </div>
      ) : (
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-2'>
          {visibleProjects.map((project) => {
            const applied = appliedProjectIds.has(String(project.projectId));

            return (
              <article
                key={project.projectId}
                role='link'
                tabIndex={0}
                onClick={() =>
                  router.push(
                    `/artist-page/job-details-page?id=${encodeURIComponent(project.projectId)}`
                  )
                }
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    router.push(
                      `/artist-page/job-details-page?id=${encodeURIComponent(project.projectId)}`
                    );
                  }
                }}
                className='relative flex h-full cursor-pointer flex-col rounded-2xl border border-[#EAEAEA] bg-white px-4 py-4 shadow-sm transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3A98BB]'
              >
                <div className='absolute right-3 top-3 flex gap-1'>
                  <button
                    type='button'
                    aria-label={`Share ${project.title}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      shareProject(project.projectId, project.title);
                    }}
                    className='rounded-full p-2 text-gray-500 hover:bg-gray-100'
                  >
                    <FaShareAlt />
                  </button>
                  <button
                    type='button'
                    aria-label={
                      project.isSaved
                        ? `Unsave ${project.title}`
                        : `Save ${project.title}`
                    }
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleSave(project.projectId);
                    }}
                    className='rounded-full p-2 text-[#3A98BB] hover:bg-gray-100'
                  >
                    {project.isSaved ? <FaBookmark /> : <FaRegBookmark />}
                  </button>
                </div>
                <p className='text-xs leading-4 text-[#878787]'>
                  Job Status:{' '}
                  <span
                    className={`font-medium capitalize ${
                      applied ? 'text-[#035A7A]' : getStatusClassName(project.status)
                    }`}
                  >
                    {applied ? 'Applied' : getStatusLabel(project.status)}
                  </span>
                </p>
                <Link
                  href={`/artist-page/job-details-page?id=${encodeURIComponent(project.projectId)}`}
                  className='block pr-16 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3A98BB]'
                >
                  <h2 className='mt-1 text-base font-bold text-[#222222] lg:text-lg'>
                    {project.title}
                  </h2>
                </Link>
                <p className='mt-1 text-sm text-gray-500'>{timeAgo(project.postedAt)}</p>
                <p className='mt-3 text-sm leading-6 text-[#727272] lg:text-base'>
                  {project.description &&
                  project.description.length > DESCRIPTION_PREVIEW_CHARS ? (
                    <>
                      {project.description.slice(0, DESCRIPTION_PREVIEW_CHARS).trimEnd()}{' '}
                      ... <span className='font-medium text-[#3A98BB]'>Read More</span>
                    </>
                  ) : (
                    project.description
                  )}
                </p>

                {!!project.skillsRequired?.length && (
                  <div className='mt-4 flex flex-wrap gap-3'>
                    {project.skillsRequired.map((skill) => (
                      <span
                        key={skill}
                        className='rounded-full bg-[#F0F0F0] px-5 py-2 text-sm text-[#4B4B4B] lg:text-base'
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {/* Mobile: stacked rows. Desktop: one row, pinned to the bottom of the card. */}
                <div className='mt-auto flex flex-col gap-3 pt-5 text-sm text-[#6B7280] lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-6 lg:text-base xl:gap-x-10'>
                  <p className='flex items-center gap-2'>
                    <HiOutlineCash className='h-5 w-5 shrink-0' />
                    <span className='min-w-[5.5rem] lg:min-w-0'>Budget</span>
                    <span className='font-bold text-[#1F2937]'>
                      {formatProjectBudgetWithSymbol(project)}
                    </span>
                  </p>
                  <p className='flex items-center gap-2'>
                    <FaRegClock className='h-5 w-5 shrink-0' />
                    <span className='min-w-[5.5rem] lg:min-w-0'>Timeframe</span>
                    <span className='font-bold text-[#1F2937]'>
                      {formatProjectTimeline(project) || '—'}
                    </span>
                  </p>
                  <p className='flex items-center gap-2'>
                    <ProposalsIcon className='h-5 w-5 shrink-0' />
                    <span className='min-w-[5.5rem] lg:min-w-0'>Proposals</span>
                    <span className='font-bold text-[#1F2937]'>
                      {project.proposalsCount ?? 0}
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Same pagination as /fashion-designers/my-projects */}
      {!activeQuery.isError && !activeQuery.isPending && (
        <div className='flex justify-center items-center mt-8 mb-20 w-full max-w-[61.25rem] mx-auto'>
          <Pagination
            showControls
            total={Math.max(pagination?.totalPages ?? 0, 1)}
            page={pagination?.currentPage ?? 1}
            onChange={(nextPage) => changePage(Number(nextPage))}
            classNames={{
              cursor: 'bg-[#3A98BB] text-white',
            }}
          />
        </div>
      )}

      {saveMutation.isError && (
        <p role='alert' className='mt-4 text-center text-sm text-red-600'>
          {saveErrorMessage}
        </p>
      )}

      <div className='fixed bottom-24 right-6 z-[9999] lg:hidden'>
        <Link
          href='/artist-page/license-your-design'
          className='flex items-center rounded-full border border-[#73D9FF] bg-[#EAF9FF] p-4 text-[#035A7A] shadow-2xl'
          aria-label='List a Design'
        >
          <FiPlus className='h-6 w-6 shrink-0' />
        </Link>
      </div>
    </section>
  );
};

export default ProjectPage;
