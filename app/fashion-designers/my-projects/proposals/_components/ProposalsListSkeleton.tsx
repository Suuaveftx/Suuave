import { Card, CardBody } from '@heroui/react';

const Bar = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded bg-gray-200 ${className}`} />
);

const ProposalCardSkeleton = () => (
  <Card shadow='none' className='border rounded-2xl bg-white'>
    <CardBody className='p-6'>
      <div className='flex gap-4 text-left'>
        <Bar className='w-14 h-14 shrink-0 rounded-xl' />
        <div className='flex flex-col gap-2 justify-center'>
          <Bar className='h-5 w-36' />
          <Bar className='h-4 w-24' />
          <Bar className='h-3.5 w-32' />
        </div>
      </div>

      <div className='mt-6 text-left'>
        <Bar className='h-3 w-16 mb-3' />
        <div className='space-y-2.5'>
          <Bar className='h-4 w-full' />
          <Bar className='h-4 w-11/12' />
          <Bar className='h-4 w-2/3' />
        </div>
      </div>

      <div className='mt-6'>
        <Bar className='h-3 w-28' />
      </div>
    </CardBody>
  </Card>
);

type ProposalsListSkeletonProps = {
  /** Number of placeholder proposal cards to render. */
  count?: number;
};

export default function ProposalsListSkeleton({ count = 3 }: ProposalsListSkeletonProps) {
  return (
    <div
      role='status'
      aria-busy='true'
      aria-label='Loading proposals'
      className='flex flex-col gap-4'
    >
      <span className='sr-only'>Loading proposals</span>
      {Array.from({ length: count }, (_, index) => (
        <ProposalCardSkeleton key={index} />
      ))}
    </div>
  );
}
