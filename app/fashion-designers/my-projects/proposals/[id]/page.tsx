'use client';

import React, { use, useState } from 'react';
import { Avatar, Button, Card, CardBody } from '@heroui/react';
import { FaLocationDot } from 'react-icons/fa6';
import { HiArrowLeft } from 'react-icons/hi';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import PageContainer from '@/components/layout/PageContainer';
import { useProject } from '@/app/projects/queries/projects.queries';
import { getProjectApiErrorMessage } from '@/app/projects/api/projects';

import { formatProposalDate } from '../../utils/proposal-formatters';
import { useProjectProposals } from '../../queries/proposals.queries';
import { Roles } from '@/utils/enum';
import { useQueries } from '@tanstack/react-query';
import { getArtistProfileForBrand } from '@/app/artist-page/personal-details/api/artist-profile';
import { brandArtistprofileQueryKey } from '@/app/artist-page/personal-details/queries/artist-profile-queries';
import { formatProposalRole } from '../../utils/proposal-formatters';

import ProposalsListSkeleton from '../_components/ProposalsListSkeleton';

type ProposalsListProps = {
  params: Promise<{ id: string }>;
};

const ProposalsList = ({ params }: ProposalsListProps) => {
  const { id } = use(params);
  const router = useRouter();
  const proposalsQuery = useProjectProposals(id);
  const projectQuery = useProject(id);
  const proposals = proposalsQuery.data?.data?.proposals ?? [];
  const [expandedProposalIds, setExpandedProposalIds] = useState<Set<string>>(new Set());
  const artistProfiles = useQueries({
    queries: proposals.map((proposal) => ({
      queryKey: [...brandArtistprofileQueryKey, proposal.artist?.id ?? 'unknown'],
      queryFn: () => getArtistProfileForBrand(proposal.artist.id),
      enabled: Boolean(proposal.artist?.id),
      staleTime: 60_000,
    })),
  });

  return (
    <PageContainer className='!px-0 sm:!px-4 md:!px-6 lg:!px-8'>
      <div className='min-h-screen w-full pb-24 lg:pb-0 px-4 lg:mx-auto lg:px-0 pt-4 lg:pt-8 flex flex-col gap-6'>
        <div className='flex flex-col'>
          <Button
            isIconOnly
            variant='light'
            onPress={() => router.back()}
            className='min-w-8 w-8 h-8 -ml-2 text-[#222222]'
          >
            <HiArrowLeft size={24} />
          </Button>
          <h1 className='text-3xl font-bold mt-4 text-[#222222]'>Proposals</h1>
        </div>

        <div className='h-px bg-gray-100 w-full' />

        <Card shadow='none' className='border rounded-xl bg-white shrink-0'>
          <CardBody className='px-6 py-5 flex flex-row justify-between items-center text-sm md:text-base'>
            <p className='font-semibold text-[#222222]'>
              Related Project -{' '}
              <span className='text-[#767676] font-normal'>
                {projectQuery.data?.title ?? 'Project'}
              </span>
            </p>
          </CardBody>
        </Card>

        {proposalsQuery.isPending && <ProposalsListSkeleton />}
        {proposalsQuery.isError && (
          <p role='alert' className='text-center py-10 text-red-600'>
            {getProjectApiErrorMessage(proposalsQuery.error) ||
              'Unable to load proposals.'}
          </p>
        )}
        {!proposalsQuery.isPending &&
          !proposalsQuery.isError &&
          proposals.length === 0 && (
            <p className='text-center py-10 text-[#767676]'>
              No proposals have been submitted for this project.
            </p>
          )}

        <div className='flex flex-col gap-4'>
          {proposals.map((item, index) => (
            <Card
              key={item.id}
              shadow='none'
              className='border rounded-2xl bg-white hover:border-[#CCE7F2] transition-colors'
              as={Link}
              href={`/fashion-designers/my-projects/proposals/${id}/${item.id}`}
            >
              <CardBody className='p-6'>
                <div className='flex gap-4 text-left'>
                  <Avatar
                    src={item.artist?.image ?? undefined}
                    className='w-14 h-14 shrink-0 rounded-xl'
                  />
                  <div className='flex flex-col gap-1 justify-center'>
                    <h4 className='text-[#3A98BB] font-bold text-lg leading-tight'>
                      {item.artist?.name ?? 'Artist'}
                    </h4>
                    <p className='text-[#767676] text-sm font-medium'>
                      {formatProposalRole(Roles.artist)}
                    </p>
                    {(item.artist?.location || artistProfiles[index]?.data?.data) && (
                      <div className='flex items-center gap-1.5 text-[#767676]'>
                        <FaLocationDot size={12} />
                        <span className='text-sm'>
                          {item.artist?.location ||
                            [
                              artistProfiles[index]?.data?.data?.currentCity,
                              artistProfiles[index]?.data?.data?.countryOfResidence,
                            ]
                              .filter(Boolean)
                              .join(', ') ||
                            'Location unavailable'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className='mt-6 text-left'>
                  <p className='font-bold text-[#767676] mb-2 uppercase text-xs tracking-wider'>
                    Proposal
                  </p>
                  <p className='text-[#333333] text-md leading-relaxed'>
                    {expandedProposalIds.has(item.id)
                      ? item.coverLetter
                      : `${item.coverLetter.slice(0, 140).trimEnd()}${item.coverLetter.length > 140 ? '… ' : ''}`}
                    {item.coverLetter.length > 140 && (
                      <button
                        type='button'
                        className='text-[#3A98BB] ml-1 italic hover:underline'
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          setExpandedProposalIds((current) => {
                            const next = new Set(current);
                            if (next.has(item.id)) next.delete(item.id);
                            else next.add(item.id);
                            return next;
                          });
                        }}
                      >
                        {expandedProposalIds.has(item.id) ? 'see less' : 'see more'}
                      </button>
                    )}
                  </p>
                </div>
                <div className='mt-6 flex items-center justify-between'>
                  <p className='text-[#767676] text-xs font-medium'>
                    Sent: {formatProposalDate(item.createdAt)}
                  </p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </PageContainer>
  );
};

export default ProposalsList;
