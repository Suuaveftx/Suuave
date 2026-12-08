'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Input,
  Card,
  CardBody,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  useDisclosure,
  Pagination,
} from '@heroui/react';

import {
  MagnifyingGlassIcon,
  EllipsisHorizontalIcon,
  TrashIcon,
  PencilIcon,
  ChevronLeftIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import DeleteConfirmationModal from './DeleteConfirmationModal';
import ProjectsSkeleton from './ProjectsSkeleton';

import { useDeleteProject, useProjects } from '@/app/projects/queries/projects.queries';
import { getProjectApiErrorMessage } from '@/app/projects/api/projects';

// API status -> the label/colour the template shows ("Active" in green, ...)
const STATUS_STYLES = {
  open: { label: 'Active', color: 'text-[#056D16]' },
  in_progress: { label: 'In progress', color: 'text-[#035A7A]' },
  completed: { label: 'Completed', color: 'text-[#767676]' },
  cancelled: { label: 'Cancelled', color: 'text-[#B42318]' },
};

const getStatus = (status) =>
  STATUS_STYLES[status] ?? {
    label: String(status ?? '').replace(/_/g, ' '),
    color: 'text-[#767676]',
  };

// The projects API does not return a hired count yet; show "—" until it does
// (template field name is `hired`).
const getHiredCount = (project) => project.hiredCount ?? project.hired ?? '0';

const MyProjects = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 10;
  const {
    data: projectList,
    isPending: isProjectsPending,
    error: projectsError,
  } = useProjects({
    page: currentPage,
    limit: projectsPerPage,
    filter: 'recently',
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });
  const deleteProjectMutation = useDeleteProject();
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [isSuccessMessageVisible, setIsSuccessMessageVisible] = useState(true);
  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onOpenChange: onDeleteOpenChange,
    onClose: onDeleteClose,
  } = useDisclosure();
  const [projectToDelete, setProjectToDelete] = useState(null);

  const serverProjects = projectList?.projects ?? [];
  // While the debounced server search is still catching up, filter what is already
  // on screen so results react to every keystroke.
  const pendingTerm = searchTerm.trim().toLowerCase();
  const isSearchPending = pendingTerm !== debouncedSearch.toLowerCase();
  const currentProjects =
    isSearchPending && pendingTerm
      ? serverProjects.filter((project) =>
          [project.title, project.description, ...(project.skillsRequired ?? [])]
            .filter(Boolean)
            .some((text) => String(text).toLowerCase().includes(pendingTerm))
        )
      : serverProjects;
  const totalPages = projectList?.pagination.totalPages ?? 0;
  const successMessage = !isSuccessMessageVisible
    ? ''
    : searchParams.get('created')
      ? 'Project published successfully.'
      : searchParams.get('updated')
        ? 'Project updated successfully.'
        : '';

  const dismissSuccessMessage = () => {
    setIsSuccessMessageVisible(false);
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete('created');
    nextParams.delete('updated');
    const query = nextParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(searchTerm.trim()), 200);
    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    const lastPage = Math.max(projectList?.pagination.totalPages ?? 1, 1);
    if (currentPage > lastPage) setCurrentPage(lastPage);
  }, [currentPage, projectList?.pagination.totalPages]);

  const handleEditProject = (project) => {
    router.push(
      `/fashion-designers/post-project?edit=true&id=${encodeURIComponent(project.projectId)}`
    );
  };

  const handleDeleteProject = async (projectId) => {
    if (!projectId) return;

    setActionError('');
    setActionSuccess('');
    try {
      await deleteProjectMutation.mutateAsync(projectId);
      setActionSuccess('Project deleted successfully.');
      onDeleteClose();
      setProjectToDelete(null);
    } catch (error) {
      setActionError(getProjectApiErrorMessage(error));
    }
  };

  const openDeleteModal = (e, project) => {
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    setProjectToDelete(project);
    onDeleteOpen();
  };

  const handleCardClick = (project) => {
    router.push(
      `/fashion-designers/my-projects/proposals/${encodeURIComponent(project.projectId)}`
    );
  };

  return (
    <>
      <div className='min-h-screen w-full pb-24 lg:pb-0 px-4 lg:mx-auto lg:px-0 pt-4 lg:pt-8'>
        <div className=''>
          {/* Header */}
          {/* Desktop Header */}
          <div className='hidden lg:flex w-full items-center mb-6'>
            <h1 className='text-[28px] font-satoshi font-bold text-[#222222] leading-none'>
              My Projects
            </h1>
          </div>

          <div className='lg:hidden flex items-center gap-1 mb-4 mt-2 -ml-3'>
            <Button
              isIconOnly
              variant='light'
              onPress={() => router.back()}
              className='min-w-fit flex items-center justify-center p-1 rounded-full w-[40px] h-[40px] bg-transparent'
            >
              <ChevronLeftIcon className='w-5 h-5 text-[#878787]' />
            </Button>
            <h1 className='text-[20px] font-semibold text-[#111111]'>My Projects</h1>
          </div>

          {/* Search Bar */}
          <div className='mb-6 lg:mb-8 w-full'>
            <Input
              placeholder='Search'
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // reset to first page on new search
              }}
              startContent={<MagnifyingGlassIcon className='w-5 h-5 text-gray-400' />}
              className='w-full'
              variant='bordered'
              radius='full'
              size='lg'
              classNames={{
                input: 'text-[15px]',
                inputWrapper: 'border-[#E1E1E1] bg-white h-12 px-5 shadow-sm',
              }}
            />
          </div>

          {successMessage && (
            <div className='mb-4 flex items-center justify-between gap-3 text-sm text-green-700'>
              <p role='status'>{successMessage}</p>
              <Button
                isIconOnly
                aria-label='Dismiss success message'
                variant='light'
                size='sm'
                onPress={dismissSuccessMessage}
              >
                <XMarkIcon className='h-5 w-5' />
              </Button>
            </div>
          )}
          {actionError && (
            <p role='alert' className='mb-4 text-sm text-red-600'>
              {actionError}
            </p>
          )}
          {actionSuccess && (
            <div className='mb-4 flex items-center justify-between gap-3 text-sm text-green-700'>
              <p role='status'>{actionSuccess}</p>
              <Button
                isIconOnly
                aria-label='Dismiss success message'
                variant='light'
                size='sm'
                onPress={() => setActionSuccess('')}
              >
                <XMarkIcon className='h-5 w-5' />
              </Button>
            </div>
          )}
          {projectsError && (
            <div role='alert' className='py-6 text-center text-sm text-red-600'>
              {axios.isAxiosError(projectsError) && projectsError.response?.status === 403
                ? 'You do not have permission to view these projects.'
                : axios.isAxiosError(projectsError) &&
                    projectsError.response?.status === 404
                  ? 'Projects are currently unavailable.'
                  : getProjectApiErrorMessage(projectsError)}
            </div>
          )}
          {isProjectsPending && <ProjectsSkeleton />}

          {/* Projects List */}
          <div className='space-y-4 w-full'>
            {!isProjectsPending && !projectsError && currentProjects.length === 0 ? (
              <p className='text-gray-500 text-center py-20'>No projects found.</p>
            ) : (
              currentProjects.map((project) => (
                <div key={project.projectId} className='w-full group'>
                  <Card className='w-full border shadow-none group-hover:shadow-md transition-shadow'>
                    <CardBody className='p-4 lg:p-8 font-satoshi'>
                      {/* --- Desktop Layout --- */}
                      <div className='hidden lg:flex flex-col gap-4'>
                        {/* Top Row: Title and Multi-options button */}
                        <div className='flex items-start justify-between gap-4'>
                          <div
                            className='flex-1 cursor-pointer'
                            onClick={() => handleCardClick(project)}
                          >
                            <h3 className='text-lg sm:text-xl font-bold text-[#222222] leading-tight'>
                              {project.title}
                            </h3>
                          </div>

                          <div className='flex items-center gap-3 shrink-0'>
                            {/* Proposals badge for desktop */}
                            <div
                              className='flex gap-2 items-center border border-[#E1E1E1] rounded-full px-4 sm:px-5 py-1.5 bg-white cursor-pointer hover:bg-gray-50 transition-colors'
                              onClick={() => handleCardClick(project)}
                            >
                              <span className='text-[#3A98BB] font-semibold text-sm sm:text-md'>
                                {project.proposalsCount ?? '—'}
                              </span>
                              <span className='text-[#767676] text-xs sm:text-sm'>
                                Proposals
                              </span>
                            </div>

                            {/* Hired badge for desktop */}
                            <div className='flex gap-2 items-center border border-[#E1E1E1] rounded-full px-4 sm:px-5 py-1.5 bg-white'>
                              <span className='text-[#767676] font-semibold text-sm sm:text-md'>
                                {getHiredCount(project)}
                              </span>
                              <span className='text-[#767676] text-xs sm:text-sm'>
                                Hired
                              </span>
                            </div>

                            <div
                              onClick={(e) => e.stopPropagation()}
                              className='shrink-0'
                            >
                              <Dropdown placement='bottom-end' shouldBlockScroll={false}>
                                <DropdownTrigger>
                                  <Button
                                    variant='bordered'
                                    isIconOnly
                                    size='sm'
                                    className='border-[#E1E1E1] rounded-full w-9 h-9 sm:w-10 sm:h-10 min-w-[36px] bg-white flex items-center justify-center p-0'
                                  >
                                    <EllipsisHorizontalIcon className='w-5 h-5 text-[#222222]' />
                                  </Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                  className='w-[140px]'
                                  aria-label='Project actions'
                                  onAction={(key) => {
                                    if (key === 'edit') handleEditProject(project);
                                    if (key === 'delete') openDeleteModal(null, project);
                                  }}
                                >
                                  <DropdownItem
                                    key='edit'
                                    startContent={<PencilIcon className='w-4 h-4' />}
                                  >
                                    Edit
                                  </DropdownItem>
                                  <DropdownItem
                                    key='delete'
                                    className='text-danger'
                                    color='danger'
                                    startContent={<TrashIcon className='w-4 h-4' />}
                                  >
                                    Delete
                                  </DropdownItem>
                                </DropdownMenu>
                              </Dropdown>
                            </div>
                          </div>
                        </div>

                        {/* Info Lines */}
                        <div
                          className='flex flex-col gap-2 cursor-pointer'
                          onClick={() => handleCardClick(project)}
                        >
                          <div className='flex items-center gap-2 text-md'>
                            <span className='text-[#222222]'>Posted :</span>
                            <span className='text-[#767676]'>
                              {project.postedAt
                                ? new Date(project.postedAt).toLocaleDateString()
                                : 'Date unavailable'}
                            </span>
                          </div>

                          <div className='flex items-center gap-2 text-md'>
                            <span className='text-[#222222]'>Status :</span>
                            <span
                              className={`${getStatus(project.status).color} font-medium`}
                            >
                              {getStatus(project.status).label}
                            </span>
                          </div>
                          <div className='flex items-center gap-2 text-md'>
                            <span className='text-[#222222]'>Budget :</span>
                            <span className='text-[#767676]'>
                              {project.currency} {project.budget.toLocaleString()}
                            </span>
                          </div>
                          {project.description && (
                            <>
                              <p className='line-clamp-2 text-sm text-[#767676]'>
                                {project.description}
                              </p>
                              {project.description.length > 140 && (
                                <span className='text-sm font-semibold text-[#035A7A]'>
                                  Read more
                                </span>
                              )}
                            </>
                          )}
                          {!!project.skillsRequired?.length && (
                            <div className='flex flex-wrap gap-2'>
                              {project.skillsRequired.map((skill) => (
                                <span
                                  key={skill}
                                  className='rounded-full bg-gray-100 px-3 py-1 text-xs'
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* --- Mobile Layout --- */}
                      <div className='flex lg:hidden flex-col gap-[14px]'>
                        {/* Top Row */}
                        <div className='flex items-start justify-between gap-4 w-full'>
                          <div
                            className='flex-1 min-w-0 cursor-pointer pr-2'
                            onClick={() => handleCardClick(project)}
                          >
                            <h3 className='text-[15px] sm:text-lg font-bold text-[#111111] leading-snug break-words line-clamp-2'>
                              {project.title}
                            </h3>
                          </div>

                          <div
                            onClick={(e) => e.stopPropagation()}
                            className='shrink-0 flex items-center'
                          >
                            <Dropdown placement='bottom-end' shouldBlockScroll={false}>
                              <DropdownTrigger>
                                <Button
                                  variant='bordered'
                                  isIconOnly
                                  size='sm'
                                  className='border border-gray-200 rounded-full w-[32px] h-[32px] min-w-[32px] min-h-[32px] bg-white flex items-center justify-center p-0'
                                >
                                  <EllipsisHorizontalIcon className='w-5 h-5 text-gray-400' />
                                </Button>
                              </DropdownTrigger>
                              <DropdownMenu
                                className='w-[140px]'
                                aria-label='Project actions'
                                onAction={(key) => {
                                  if (key === 'edit') handleEditProject(project);
                                  if (key === 'delete') openDeleteModal(null, project);
                                }}
                              >
                                <DropdownItem
                                  key='edit'
                                  startContent={<PencilIcon className='w-4 h-4' />}
                                >
                                  Edit
                                </DropdownItem>
                                <DropdownItem
                                  key='delete'
                                  className='text-danger'
                                  color='danger'
                                  startContent={<TrashIcon className='w-4 h-4' />}
                                >
                                  Delete
                                </DropdownItem>
                              </DropdownMenu>
                            </Dropdown>
                          </div>
                        </div>

                        {/* Details Grid */}
                        <div
                          className='flex flex-col gap-3 cursor-pointer mt-1'
                          onClick={() => handleCardClick(project)}
                        >
                          <div className='flex justify-between items-center text-[15px]'>
                            <span className='text-[#767676]'>Posted :</span>
                            <span className='text-[#222222]'>
                              {project.postedAt
                                ? new Date(project.postedAt).toLocaleDateString()
                                : 'Date unavailable'}
                            </span>
                          </div>

                          <div className='flex justify-between items-center text-[15px]'>
                            <span className='text-[#767676]'>Job Status :</span>
                            <span className={getStatus(project.status).color}>
                              {getStatus(project.status).label}
                            </span>
                          </div>

                          <div className='flex justify-between items-center text-[15px]'>
                            <span className='text-[#767676]'>Proposals</span>
                            <span className='text-[#3A98BB] font-medium'>
                              {project.proposalsCount ?? '—'}
                            </span>
                          </div>

                          <div className='flex justify-between items-center text-[15px]'>
                            <span className='text-[#767676]'>Hired</span>
                            <span className='text-[#222222] font-medium'>
                              {getHiredCount(project)}
                            </span>
                          </div>

                          <div className='flex justify-between items-center text-[15px]'>
                            <span className='text-[#767676]'>Budget</span>
                            <span className='text-[#222222] font-medium'>
                              {project.currency} {project.budget.toLocaleString()}
                            </span>
                          </div>
                          {project.description && (
                            <>
                              <p className='line-clamp-2 text-sm text-[#767676]'>
                                {project.description}
                              </p>
                              {project.description.length > 140 && (
                                <span className='text-sm font-semibold text-[#035A7A]'>
                                  Read more
                                </span>
                              )}
                            </>
                          )}
                          {!!project.skillsRequired?.length && (
                            <div className='flex flex-wrap gap-2'>
                              {project.skillsRequired.map((skill) => (
                                <span
                                  key={skill}
                                  className='rounded-full bg-gray-100 px-3 py-1 text-xs'
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {/* Stays visible while searching (even with a single page or no matches). */}
          {!projectsError && !isProjectsPending && (
            <div className='flex justify-center items-center mt-8 mb-20 w-full max-w-[61.25rem] mx-auto'>
              <Pagination
                showControls
                total={Math.max(totalPages, 1)}
                page={currentPage}
                onChange={(nextPage) => setCurrentPage(Number(nextPage))}
                classNames={{
                  cursor: 'bg-[#3A98BB] text-white',
                }}
              />
            </div>
          )}
        </div>

        <DeleteConfirmationModal
          isOpen={isDeleteOpen}
          onOpenChange={onDeleteOpenChange}
          onConfirm={() => handleDeleteProject(projectToDelete?.projectId)}
          projectTitle={projectToDelete?.title}
          confirmButtonText={
            deleteProjectMutation.isPending ? 'Deleting...' : 'Yes, Delete'
          }
        />
      </div>
    </>
  );
};

export default MyProjects;
