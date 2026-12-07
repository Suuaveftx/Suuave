'use client';
import React from 'react';
import { Button } from '@heroui/react';
import ContractListSkeleton, { ContractSkeletonVariant } from './ContractListSkeleton';

type Props =
  | { type: 'loading'; variant?: ContractSkeletonVariant }
  | { type: 'error'; message?: string; onRetry?: () => void };

export default function ContractListState(props: Props) {
  if (props.type === 'loading') {
    return <ContractListSkeleton variant={props.variant ?? 'pending'} />;
  }
  return (
    <div className='text-center py-12' role='alert'>
      <p className='text-gray-600 mb-4'>
        {props.message || 'We could not load your contracts.'}
      </p>
      {props.onRetry && (
        <Button radius='full' variant='bordered' onPress={props.onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
