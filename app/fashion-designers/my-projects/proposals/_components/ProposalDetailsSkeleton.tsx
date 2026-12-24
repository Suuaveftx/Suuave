import { Card, CardBody } from '@heroui/react';
import PageContainer from '@/components/layout/PageContainer';

const Bar = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded bg-gray-200 ${className}`} />
);

export default function ProposalDetailsSkeleton() {
  return (
    <PageContainer
      aria-busy='true'
      aria-label='Loading proposal details'
      className='font-satoshi pt-4 md:pt-7 pb-32 lg:pb-20 bg-[#F5F8FA] lg:bg-transparent !px-0 sm:!px-4 md:!px-6 lg:!px-8'
    >
      <span role='status' className='sr-only'>Loading proposal details</span>

      <div className='lg:hidden flex items-center gap-3 mb-4 mt-4 px-4'>
        <Bar className='h-10 w-10 rounded-full' />
        <Bar className='h-6 w-40' />
      </div>

      <div className='flex flex-col lg:grid lg:grid-cols-[1.8fr_0.7fr] gap-4 lg:gap-8 mt-4 lg:mt-12 w-full px-4 lg:px-0'>
        <div className='flex flex-col gap-4 lg:gap-6'>
          <Card shadow='none' className='border rounded-2xl bg-white'>
            <CardBody className='gap-5 p-6 lg:p-8'>
              <Bar className='h-4 w-40' />
              <Bar className='h-7 w-32' />
              <div className='space-y-3'>
                <Bar className='h-4 w-full' />
                <Bar className='h-4 w-full' />
                <Bar className='h-4 w-11/12' />
                <Bar className='h-4 w-4/5' />
              </div>
            </CardBody>
          </Card>

          <Card shadow='none' className='border rounded-2xl bg-white'>
            <CardBody className='gap-5 p-6 lg:p-8'>
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className='flex items-center justify-between gap-6'>
                  <Bar className='h-4 w-28' />
                  <Bar className='h-4 w-36' />
                </div>
              ))}
            </CardBody>
          </Card>

          <Card shadow='none' className='border rounded-2xl bg-white'>
            <CardBody className='gap-4 p-6 lg:p-8'>
              <Bar className='h-5 w-36 mb-1' />
              <Bar className='h-4 w-3/4' />
              <Bar className='h-4 w-2/3' />
            </CardBody>
          </Card>
        </div>

        <div className='flex flex-col gap-6'>
          <Card shadow='none' className='hidden lg:block border rounded-2xl bg-white'>
            <CardBody className='flex gap-5 flex-col p-8'>
              <Bar className='h-14 w-full rounded-full' />
              <Bar className='h-14 w-full rounded-full' />
            </CardBody>
          </Card>

          <Card shadow='none' className='border rounded-2xl bg-white'>
            <CardBody className='flex flex-col items-center gap-4 p-8 py-10'>
              <Bar className='h-24 w-24 rounded-full' />
              <Bar className='h-5 w-36' />
              <Bar className='h-4 w-32' />
              <Bar className='h-4 w-40' />
              <Bar className='h-4 w-36' />
            </CardBody>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
