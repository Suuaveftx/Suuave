'use client';

import { Button, Card, CardBody, Form } from '@heroui/react';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useShallow } from 'zustand/react/shallow';

import { useAppStore } from '@/store';
import { selectProjectEditor } from '@/app/projects/slice/project-slice';
import PageContainer from '@/components/layout/PageContainer';
import {
  useCreateProject,
  useProject,
  useUpdateProject,
  useUploadProjectReference,
} from '@/app/projects/queries/projects.queries';
import { getProjectApiErrorMessage } from '@/app/projects/api/projects';

import { DEFAULT_VALUES, DESIGN_STYLE_LABELS, SKILL_LABELS } from '../_constants';
import { useFileSelection } from '../_hooks/useFileSelection';
import { toFixedBudget } from '../_utils/budget';
import { getSubmissionErrors } from '../_utils/submissionErrors';
import { toInputValue, toList } from '../_utils/form-values';
import type { ProjectFormValues } from '../_types';
import BasicDetailsFields from './BasicDetailsFields';
import BudgetFields from './BudgetFields';
import CurrencyField from './CurrencyField';
import FormActions from './FormActions';
import FormStatusMessages from './FormStatusMessages';
import ReferenceUpload from './ReferenceUpload';
import TagInput from './TagInput';
import TimeframeFields from './TimeframeFields';

const PostProjectForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEditMode = searchParams?.get('edit') === 'true';
  const projectId = searchParams?.get('id');
  const { updateProject, editProject, clearEditProject } = useAppStore(
    useShallow(selectProjectEditor)
  );
  const isApiEditMode = isEditMode && Boolean(projectId);

  const {
    data: apiProject,
    isPending: isApiProjectPending,
    error: apiProjectError,
  } = useProject(isApiEditMode ? projectId : null);
  const createProjectMutation = useCreateProject();
  const updateProjectMutation = useUpdateProject();
  const uploadReferenceMutation = useUploadProjectReference();

  const { selectedFiles, fileValidationError, handleFileChange, removeFile, resetFiles } =
    useFileSelection();

  const [skillError, setSkillError] = useState('');
  const [designStyleError, setDesignStyleError] = useState('');
  const [submissionError, setSubmissionError] = useState('');
  const [createdProjectId, setCreatedProjectId] = useState(null);
  const [uploadedReferenceCount, setUploadedReferenceCount] = useState(0);
  const [uploadedImageUrls, setUploadedImageUrls] = useState([]);
  const [isUploadingReferences, setIsUploadingReferences] = useState(false);
  const [resetCount, setResetCount] = useState(0); // remounts TagInputs on Cancel

  const { control, handleSubmit, setValue, setError, watch, reset } =
    useForm<ProjectFormValues>({
      defaultValues: DEFAULT_VALUES,
    });
  const formData = watch();

  const isLocked = Boolean(createdProjectId);
  const lockedOrApiEdit = isApiEditMode || isLocked;

  // Pre-fill the form in edit mode
  useEffect(() => {
    const projectToEdit = isApiEditMode ? apiProject : editProject;
    if (!isEditMode || !projectToEdit) return;

    reset({
      ...DEFAULT_VALUES,
      projectTitle: projectToEdit.title || '',
      projectDetails: toInputValue(projectToEdit.description),
      fashionDesignerSkills: toList(
        isApiEditMode ? (apiProject.skillsRequired ?? []) : editProject.skills
      ),
      designStyles: toList(isApiEditMode ? (apiProject.designStyle ?? []) : editProject.style),
      projectBudget: toFixedBudget(projectToEdit.budget),
      projectTimeframe: toInputValue(
        isApiEditMode
          ? (apiProject.projectTimeframe ??
              apiProject.project_timeframe ??
              apiProject.timeframe ??
              apiProject.duration)
          : editProject.timeframe
      ),
      projectCurrency: toInputValue(projectToEdit.currency) || 'USD',
      durationType: isApiEditMode
        ? apiProject.durationType ?? apiProject.duration_type ?? 'days'
        : 'days',
    });
  }, [isEditMode, isApiEditMode, apiProject, editProject, reset]);

  const onReset = () => {
    resetFiles();
    setSkillError('');
    setDesignStyleError('');
    setSubmissionError('');
    setCreatedProjectId(null);
    setUploadedReferenceCount(0);
    setUploadedImageUrls([]);
    setResetCount((count) => count + 1);
    reset(DEFAULT_VALUES);
    if (isEditMode && !isApiEditMode) clearEditProject();
  };

  const showSubmissionError = (error) => {
    const { message, skills, styles, fields } = getSubmissionErrors(error);
    if (message) setSubmissionError(message);
    if (skills) setSkillError(skills);
    if (styles) setDesignStyleError(styles);
    fields.forEach(([name, text]) => setError(name, { type: 'server', message: text }));
  };

  const onSubmit = async (data) => {
    setSubmissionError('');
    if (isEditMode && (isApiEditMode ? !apiProject : !editProject)) {
      setSubmissionError(
        'This project could not be loaded. Return to My Projects and try again.'
      );
      return;
    }
    if (fileValidationError) return;
    if (!data.fashionDesignerSkills.length) {
      setSkillError('Add at least one required skill.');
      return;
    }
    if (!data.designStyles.length) {
      setDesignStyleError('Add at least one design style.');
      return;
    }

    const dataToSave = {
      title: data.projectTitle,
      description: data.projectDetails,
      skills: data.fashionDesignerSkills,
      style: data.designStyles,
      budget: Number(Number(data.projectBudget).toFixed(2)),
      currency: data.projectCurrency,
      timeframe: Number(data.projectTimeframe),
      durationType: 'days' as const,
      referenceFiles: selectedFiles.map((f) => f.name),
    };

    if (isApiEditMode) {
      try {
        const updatedProject = await updateProjectMutation.mutateAsync({
          projectId: apiProject.projectId,
          input: {
            title: dataToSave.title.trim(),
            description: dataToSave.description.trim(),
            budget: dataToSave.budget,
          },
        });
        clearEditProject();
        router.push(
          `/fashion-designers/my-projects?updated=true&message=${encodeURIComponent(updatedProject.message)}`
        );
      } catch (error) {
        setSubmissionError(getProjectApiErrorMessage(error));
      }
      return;
    }

    if (isEditMode && editProject) {
      updateProject(editProject.id, dataToSave);
      clearEditProject();
      router.push('/fashion-designers/my-projects');
      return;
    }

    let newProjectId = createdProjectId;
    let createdProjectMessage = createProjectMutation.data?.message ?? '';
    try {
      if (!newProjectId) {
        const createdProject = await createProjectMutation.mutateAsync({
          title: dataToSave.title.trim(),
          description: dataToSave.description.trim(),
          skillsRequired: dataToSave.skills,
          designStyle: dataToSave.style,
          budget: dataToSave.budget,
          currency: dataToSave.currency,
          durationType: dataToSave.durationType,
          projectTimeframe: dataToSave.timeframe,
        });
        newProjectId = createdProject.data.projectId;
        createdProjectMessage = createdProject.message;
        setCreatedProjectId(newProjectId);
      }

      setIsUploadingReferences(true);
      const imageUrls = [...uploadedImageUrls];
      for (let index = uploadedReferenceCount; index < selectedFiles.length; index += 1) {
        const uploaded = await uploadReferenceMutation.mutateAsync({
          file: selectedFiles[index].originalFile,
          projectId: newProjectId,
        });
        imageUrls.push(uploaded.data.storage_url);
        setUploadedImageUrls([...imageUrls]);
        setUploadedReferenceCount(index + 1);
      }

      // GET /projects/{id} only returns what is stored on the project itself,
      // so attach the uploaded Cloudinary URLs to it as referenceImages.
      if (imageUrls.length > 0) {
        try {
          await updateProjectMutation.mutateAsync({
            projectId: newProjectId,
            input: { referenceImages: imageUrls },
          });
        } catch (attachError) {
          setSubmissionError(getProjectApiErrorMessage(attachError));
          return;
        }
      }

      setCreatedProjectId(null);
      setUploadedReferenceCount(0);
      setUploadedImageUrls([]);
      router.push(
        `/fashion-designers/my-projects?created=true&message=${encodeURIComponent(createdProjectMessage)}`
      );
    } catch (error) {
      if (newProjectId) {
        setSubmissionError(getProjectApiErrorMessage(error));
      } else {
        showSubmissionError(error);
      }
    } finally {
      setIsUploadingReferences(false);
    }
  };

  const isBusy =
    createProjectMutation.isPending ||
    updateProjectMutation.isPending ||
    uploadReferenceMutation.isPending ||
    isUploadingReferences;

  const isSubmitDisabled =
    (isEditMode &&
      (isApiEditMode
        ? !apiProject || isApiProjectPending || Boolean(apiProjectError)
        : !editProject)) ||
    isBusy;

  return (
    <PageContainer className='pt-4 lg:pt-8 pb-4 lg:pb-6 min-h-screen bg-[#F9FAFB] lg:bg-transparent px-4 sm:px-6 lg:px-0'>
      {/* Mobile Header */}
      <div className='lg:hidden flex items-center gap-3 mb-6 mt-2 -ml-2'>
        <Button
          isIconOnly
          variant='light'
          onPress={() => router.back()}
          className='rounded-full min-w-fit w-11 h-11 bg-transparent'
        >
          <ChevronLeftIcon className='w-6 h-6 text-[#222222]' />
        </Button>
        <h1 className='text-xl font-bold text-[#222222]'>
          {isEditMode ? 'Edit Project' : 'Post a Project'}
        </h1>
      </div>

      {/* Desktop Header */}
      <div className='hidden lg:flex items-center gap-3 mb-6'>
        <p className='font-bold text-2xl'>
          {isEditMode ? 'Edit Project' : 'Post a Project'}
        </p>
      </div>

      <Card
        shadow='none'
        className='w-full bg-white border border-[#F0F0F0] lg:border-2 lg:border-gray-200 rounded-[20px] lg:rounded-md p-5 lg:p-7 shadow-[0px_8px_30px_rgba(0,0,0,0.04)] lg:shadow-none mb-10 overflow-visible'
      >
        <CardBody className='p-0 overflow-visible'>
          <Form
            className='w-full flex-col gap-6 lg:gap-7 overflow-visible'
            onReset={onReset}
            onSubmit={handleSubmit(onSubmit)}
          >
            <FormStatusMessages
              isApiEditMode={isApiEditMode}
              isApiProjectPending={isApiProjectPending}
              apiProjectError={apiProjectError}
              submissionError={submissionError}
              missingLocalProject={isEditMode && !isApiEditMode && !editProject}
            />

            <BasicDetailsFields control={control} disabled={isLocked} />

            <ReferenceUpload
              files={selectedFiles}
              error={fileValidationError}
              disabled={lockedOrApiEdit}
              removeDisabled={lockedOrApiEdit}
              onFileChange={handleFileChange}
              onRemove={removeFile}
            />

            <TagInput
              key={`skills-${resetCount}`}
              id='skills-input'
              label='Skills Required'
              required
              values={formData.fashionDesignerSkills}
              onChange={(next) => {
                setValue('fashionDesignerSkills', next);
                setSkillError('');
              }}
              suggestions={SKILL_LABELS}
              placeholderEmpty='Type a skill and press Enter...'
              placeholderMore='Add another skill...'
              disabled={lockedOrApiEdit}
              error={skillError}
            />

            <TagInput
              key={`styles-${resetCount}`}
              id='design-style-input'
              label='Design Style'
              required
              values={formData.designStyles}
              onChange={(next) => {
                setValue('designStyles', next);
                setDesignStyleError('');
              }}
              suggestions={DESIGN_STYLE_LABELS}
              placeholderEmpty='Type a design style and press Enter...'
              placeholderMore='Add another style...'
              disabled={lockedOrApiEdit}
              error={designStyleError}
            />

            <CurrencyField control={control} disabled={lockedOrApiEdit} />

            <BudgetFields control={control} disabled={isLocked} />

            <TimeframeFields
              control={control}
              disabled={lockedOrApiEdit}
            />

            <FormActions
              isEditMode={isEditMode}
              hasCreatedProject={isLocked}
              isLoading={isBusy}
              isSubmitDisabled={isSubmitDisabled}
            />
          </Form>
        </CardBody>
      </Card>
    </PageContainer>
  );
};

export default PostProjectForm;
