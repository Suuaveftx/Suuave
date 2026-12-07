import React from 'react';

const Bar = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-gray-200 ${className}`} />
);

const ProjectsSkeleton = ({ count = 4 }: { count?: number }) => (
  <div
    role='status'
    aria-busy='true'
    aria-label='Loading projects'
    className='w-full space-y-4'
  >
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className='w-full rounded-2xl border border-[#EAEAEA] bg-white p-4 lg:p-8'
      >
        <div className='flex items-start justify-between gap-4'>
          <Bar className='h-5 w-3/5 lg:h-6 lg:w-2/5' />
          <div className='flex items-center gap-3'>
            <Bar className='hidden h-9 w-28 rounded-full lg:block' />
            <Bar className='hidden h-9 w-20 rounded-full lg:block' />
            <Bar className='h-8 w-8 rounded-full lg:h-10 lg:w-10' />
          </div>
        </div>
        <div className='mt-4 space-y-3'>
          <Bar className='h-3.5 w-40' />
          <Bar className='h-3.5 w-32' />
          <Bar className='h-3.5 w-44' />
          <Bar className='h-3.5 w-full' />
          <Bar className='h-3.5 w-4/5' />
        </div>
        <div className='mt-4 flex gap-2'>
          <Bar className='h-6 w-20 rounded-full' />
          <Bar className='h-6 w-24 rounded-full' />
          <Bar className='h-6 w-16 rounded-full' />
        </div>
      </div>
    ))}
    <span className='sr-only'>Loading projects...</span>
  </div>
);

export default ProjectsSkeleton;
