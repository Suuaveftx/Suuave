// Mirrors the real project card so nothing jumps when the data arrives.

export const ProjectCardSkeleton = () => (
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
