'use client';
import React from 'react';
import { Skeleton } from '@heroui/react';

export type ContractSkeletonVariant = 'pending' | 'ongoing' | 'completed';

const sk = '!bg-[#EDEDED] before:!via-white/70';

/** Search input + filter, same sizing as the real tabs */
function SearchRowSkeleton({ desktopFilter = false }: { desktopFilter?: boolean }) {
  return (
    <div className='mb-4 lg:mb-6 w-full flex items-center gap-3'>
      <Skeleton className={`${sk} flex-1 h-[48px] lg:h-[42px] rounded-full`} />
      <Skeleton className={`${sk} lg:hidden w-11 h-11 rounded-full shrink-0`} />
      {desktopFilter && (
        <Skeleton
          className={`${sk} hidden lg:block w-[140px] h-[40px] rounded-full shrink-0`}
        />
      )}
    </div>
  );
}

function BannerSkeleton() {
  return <Skeleton className={`${sk} mb-5 w-full max-w-[750px] h-[48px] rounded-lg`} />;
}

function MobileCard({ twoLines = true }: { twoLines?: boolean }) {
  return (
    <div className='lg:hidden bg-white border border-gray-200 rounded-[12px] px-4 py-4'>
      <div className='flex items-start justify-between gap-2 mb-3'>
        <Skeleton className={`${sk} h-4 w-2/3 rounded-md`} />
        <Skeleton className={`${sk} h-6 w-6 rounded-full`} />
      </div>
      <div className='space-y-2'>
        <Skeleton className={`${sk} h-3 w-1/2 rounded-md`} />
        {twoLines && <Skeleton className={`${sk} h-3 w-2/5 rounded-md`} />}
      </div>
    </div>
  );
}

function PendingDesktopCard() {
  return (
    <div className='hidden lg:grid grid-cols-[1.5fr_1fr_1fr_auto] gap-x-8 items-center bg-white border border-gray-200 rounded-large px-6 py-4'>
      <Skeleton className={`${sk} h-4 w-3/4 rounded-md`} />
      <Skeleton className={`${sk} h-3.5 w-3/4 rounded-md`} />
      <Skeleton className={`${sk} h-3.5 w-3/4 rounded-md`} />
      <div className='flex gap-3'>
        <Skeleton className={`${sk} h-[42px] w-[130px] rounded-full`} />
        <Skeleton className={`${sk} h-[42px] w-[100px] rounded-full`} />
      </div>
    </div>
  );
}

function OngoingDesktopCard() {
  return (
    <div className='hidden lg:flex items-center justify-between bg-white border border-[#EAEAEA] rounded-[10px] px-8 py-5'>
      <div className='flex flex-col gap-2 w-[33%] pr-4'>
        <Skeleton className={`${sk} h-4 w-4/5 rounded-md`} />
        <Skeleton className={`${sk} h-4 w-24 rounded-[4px]`} />
      </div>
      <div className='flex items-center gap-6 w-[28%]'>
        <div className='flex flex-col gap-2 flex-1'>
          <Skeleton className={`${sk} h-3 w-full max-w-[160px] rounded-md`} />
          <Skeleton className={`${sk} h-3 w-full max-w-[140px] rounded-md`} />
        </div>
        <Skeleton className={`${sk} h-3 w-12 rounded-md`} />
      </div>
      <div className='flex items-center justify-end gap-3 flex-1'>
        <Skeleton className={`${sk} h-[40px] w-[145px] rounded-full`} />
        <Skeleton className={`${sk} h-[40px] w-[40px] rounded-full`} />
      </div>
    </div>
  );
}

function CompletedRow({ last }: { last: boolean }) {
  return (
    <div
      className={`flex items-center justify-between gap-4 bg-white rounded-[12px] border border-[#EAEAEA] px-4 py-4 md:bg-transparent md:rounded-xl md:border-0 md:px-6 md:py-5 ${
        last ? '' : 'md:border-b md:border-[#EAEAEA]'
      }`}
    >
      <div className='flex flex-col gap-2 flex-1 min-w-0'>
        <Skeleton className={`${sk} h-4 w-2/3 md:w-1/3 rounded-md`} />
        <div className='flex flex-col md:flex-row md:gap-4 gap-2'>
          <Skeleton className={`${sk} h-3 w-32 rounded-md`} />
          <Skeleton className={`${sk} h-3 w-32 rounded-md`} />
        </div>
      </div>
      <Skeleton className={`${sk} hidden md:block h-[38px] w-[110px] rounded-full`} />
      <Skeleton className={`${sk} md:hidden h-8 w-8 rounded-full`} />
    </div>
  );
}

export default function ContractListSkeleton({
  variant,
  count = 4,
}: {
  variant: ContractSkeletonVariant;
  count?: number;
}) {
  const items = Array.from({ length: count });

  return (
    <div
      className={
        variant === 'completed'
          ? 'w-full max-w-full mx-auto px-4 lg:px-0'
          : 'px-4 lg:px-0'
      }
      role='status'
      aria-busy='true'
      aria-label='Loading contracts'
    >
      {variant !== 'completed' && <BannerSkeleton />}

      {variant === 'completed' ? (
        <div className='mt-8 pb-4 lg:pb-0'>
          <SearchRowSkeleton />
        </div>
      ) : (
        <SearchRowSkeleton desktopFilter={variant === 'ongoing'} />
      )}

      {variant === 'completed' ? (
        <div className='w-full mt-4 flex flex-col gap-3 md:gap-0'>
          {items.map((_, i) => (
            <CompletedRow key={i} last={i === items.length - 1} />
          ))}
        </div>
      ) : (
        <div className='w-full space-y-3'>
          {items.map((_, i) => (
            <React.Fragment key={i}>
              <MobileCard />
              {variant === 'pending' ? <PendingDesktopCard /> : <OngoingDesktopCard />}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}

/** Full page fallback: white card + tab bar + list, matching Tabs.tsx */
export function MyContractsPageSkeleton() {
  return (
    <div className='bg-[#FFFFFF] lg:border lg:border-[#EAEAEA] w-full lg:px-[35px] py-[20px] lg:py-[45px] lg:mt-8 mb-8 rounded-[16px]'>
      <div className='flex w-full flex-col mb-6 lg:mb-8'>
        <div className='flex items-center gap-5 lg:gap-12 w-full border-b border-gray-100 px-4 lg:px-[20px] py-3'>
          <Skeleton className={`${sk} h-4 w-32 rounded-md`} />
          <Skeleton className={`${sk} h-4 w-32 rounded-md`} />
          <Skeleton className={`${sk} h-4 w-36 rounded-md`} />
        </div>
      </div>
      <div className='mt-4'>
        <ContractListSkeleton variant='pending' />
      </div>
    </div>
  );
}
