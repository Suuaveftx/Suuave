'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProposalTables from './_components/ProposalTables';
import PageContainer from '../../../components/layout/PageContainer';

const MyProposalsContent = () => {
  const searchParams = useSearchParams();

  return (
    <div id='artist-mobile-proposals-tour' data-tour='artist-proposals'>
      <PageContainer className='pt-0'>
        <div className='mb-4 flex items-center gap-2 lg:hidden'>
          <h1 className='text-[28px] font-bold text-[#222222]'>My Proposals</h1>
        </div>
        <ProposalTables
          submitted={searchParams.get('submitted') === '1'}
          updated={searchParams.get('updated') === '1'}
          withdrawn={searchParams.get('withdrawn') === '1'}
        />
      </PageContainer>
    </div>
  );
};

const Page = () => (
  <Suspense fallback={<div className='p-8' role='status'>Loading applications…</div>}>
    <MyProposalsContent />
  </Suspense>
);

export default Page;
