'use client';

import { getProjectApiErrorMessage } from '@/app/projects/api/projects';

interface FormStatusMessagesProps {
  isApiEditMode: boolean;
  isApiProjectPending: boolean;
  apiProjectError: unknown;
  submissionError: string;
  missingLocalProject: boolean;
}

const FormStatusMessages = ({
  isApiEditMode,
  isApiProjectPending,
  apiProjectError,
  submissionError,
  missingLocalProject,
}: FormStatusMessagesProps) => (
  <>
    {isApiEditMode && isApiProjectPending && (
      <p role='status' className='w-full text-sm text-gray-600'>
        Loading project details...
      </p>
    )}
    {isApiEditMode && apiProjectError && (
      <p role='alert' className='w-full text-sm text-red-600'>
        {getProjectApiErrorMessage(apiProjectError)}
      </p>
    )}
    {submissionError && (
      <p role='alert' className='w-full text-sm text-red-600'>
        {submissionError}
      </p>
    )}
    {missingLocalProject && (
      <p role='alert' className='w-full text-sm text-red-600'>
        This project could not be loaded. Return to My Projects and try again.
      </p>
    )}
  </>
);

export default FormStatusMessages;
