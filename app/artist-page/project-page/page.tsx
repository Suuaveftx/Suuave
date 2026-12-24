'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';

import SearchBar from '../../../components/Searchbar';
import ProjectPage from './_components/Project-Page';
import { BsExclamationTriangle } from 'react-icons/bs';
import { signOut } from '../../actions/services';
import { authClient } from '../../../lib/auth-client';
import { useRouter } from 'next/navigation';
import PageContainer from '../../../components/layout/PageContainer';
import { useGetProfile } from '@/lib/api-integration-helper';

const Page = () => {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timeoutId);
  }, [search]);

  // const router = useRouter();
  // const { data: session } = authClient.useSession(); // Note: Better Auth uses useSession() for hooks
  // const user = session?.user;
  // if (!user) {
  //   console.log('User signed out!!');
  //   router.push('/auth/login');
  // }

  const { data, isLoading: loadingProfile } = useGetProfile();
  const isProfileComplete = data?.data?.isProfileCompleted;

  return (
    <>
      <PageContainer withTopSpacing>
        {loadingProfile
          ? null
          : !isProfileComplete && (
              <div className='flex items-center gap-2 bg-[#EFF8FB] text-[#3A98BB] px-4 py-3 mt-2 rounded-lg'>
                <BsExclamationTriangle className='text-xl flex-shrink-0' />
                <h3 className='font-bold text-sm lg:text-base'>
                  Complete your profile setup{' '}
                  <Link
                    href='/artist-page/edit-profile'
                    className='underline underline-offset-2 hover:text-[#146C94]'
                  >
                    here
                  </Link>
                  .
                </h3>
              </div>
            )}

        <div className='flex justify-center w-full mt-6'>
          <div className='w-full'>
            <SearchBar
              placeholder='Search Jobs'
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className='mt-6 mb-20'>
          <ProjectPage search={debouncedSearch} />
        </div>
      </PageContainer>
    </>
  );
};

export default Page;
