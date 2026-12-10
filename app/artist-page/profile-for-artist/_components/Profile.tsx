'use client';
import React, { Dispatch, SetStateAction } from 'react';
import { LoaderCircle, Pencil } from 'lucide-react';
import { FaStar } from 'react-icons/fa';
import { IoLocationSharp } from 'react-icons/io5';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import EditOccupationModal from './EditOccupationModal';
import EditAboutModal from './EditAboutModal';
import { addToast, Avatar } from '@heroui/react';
import ProfileSkeleton from './ProfileSkeleton';
import { getErrorMessage } from '../../../../utils/utils';
import {} from '../../personal-details/types/profile-types';
import { ProfileInfoResponse, ResponseData } from '@/lib/common-app-types';
import { useUpdateGeneralProfile, useUploadFile } from '@/lib/api-integration-helper';

type ProfileArtistPropType = {
  data: ResponseData<ProfileInfoResponse>;
  isVisitor?: boolean;
  loadingArtistProfile?: boolean;
  loadingArtistProfileForBrand?: boolean;
  setActiveTab?: Dispatch<SetStateAction<string>>;
};

const ProfileArtist = ({
  isVisitor = false,
  data,
  loadingArtistProfile,
  loadingArtistProfileForBrand,
  setActiveTab,
}: ProfileArtistPropType) => {
  const { mutateAsync: uploadFile } = useUploadFile();
  const { mutateAsync: updateGeneralProfile, isPending: updatingGeneralProfile } =
    useUpdateGeneralProfile();

  const artistProfile = data?.data;
  const userDetails = artistProfile?.user;

  const [isExpanded, setIsExpanded] = useState(artistProfile?.bio?.length > 300);
  const [preview, setPreview] = useState('');
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const fileInputRef = useRef(null);
  const router = useRouter();

  const handleRetainArtist = () => {
    const returnPath = encodeURIComponent('/artist-page/profile-for-artist');
    router.push(
      `/fashion-designers/contracts/retain?artist=Ocean&returnUrl=${returnPath}`
    );
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !artistProfile?.id) return;

    const previousPreview = userDetails?.image;
    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setIsSavingImage(true);
    let uploadComplete = false;
    try {
      const uploadedFile = await uploadFile({
        file,
        fileableType: 'profile',
        fileableId: artistProfile.id,
      });
      uploadComplete = true;
      await updateGeneralProfile({ image: uploadedFile.storage_url });
      setPreview(uploadedFile.storage_url);
      addToast({
        title: 'Profile photo uploaded',
        description: 'Your new profile photo is ready.',
        color: 'success',
      });
    } catch (uploadError) {
      setPreview(previousPreview);
      addToast({
        title: uploadComplete
          ? 'Unable to save profile photo'
          : 'Profile photo upload failed',
        description: getErrorMessage(
          uploadError,
          uploadComplete
            ? 'The image uploaded, but could not be saved to your profile.'
            : 'Please try again.'
        ),
        color: 'danger',
      });
    } finally {
      URL.revokeObjectURL(localPreview);
      setIsSavingImage(false);
    }
  };

  const handleSaveOccupation = async (newOccupation) => {
    try {
      await updateGeneralProfile({ position: newOccupation });
      addToast({
        title: 'Occupation updated',
        description: 'Your occupation has been successfully updated.',
        color: 'success',
      });
      setIsModalOpen(false);
    } catch (uploadError) {
      addToast({
        title: 'Unable to save occupation',
        description: getErrorMessage(uploadError, 'Please try again'),
        color: 'danger',
      });
    }
  };

  const handleSaveBio = async (newBio) => {
    try {
      await updateGeneralProfile({ bio: newBio });
      addToast({
        title: 'Bio updated',
        description: 'Your bio has been successfully updated.',
        color: 'success',
      });
      setIsAboutModalOpen(false);
    } catch (uploadError) {
      addToast({
        title: 'Unable to save bio',
        description: getErrorMessage(uploadError, 'Please try again'),
        color: 'danger',
      });
    }
  };

  if (loadingArtistProfile || loadingArtistProfileForBrand) {
    return <ProfileSkeleton />;
  }

  return (
    <div
      className='w-full h-full lg:h-fit lg:w-[320px] lg:bg-white rounded-lg lg:space-y-2 
      flex flex-col items-center lg:items-start lg:text-left shadow-sm lg:shadow-none'
    >
      <div className='bg-white lg:bg-[#ffffff] w-full lg:px-6 lg:py-6 px-4 py-8 rounded-lg shadow-sm relative'>
        {/* {userDetails.role === 'artist' && (
          <div className='absolute top-6 right-4 z-10'>
            <Link
              href='/artist-page/edit-profile'
              className='px-6 py-2 rounded-full transition-all flex items-center justify-center shadow-md font-proximanova font-medium'
              style={{
                background: 'radial-gradient(circle, #EAF9FF 19%, #CCE7F2 100%)',
                color: '#035A7A',
              }}
            >
              Edit
            </Link>
          </div>
        )} */}

        <div className='space-y-4 pb-3 w-full flex flex-col items-center'>
          {/* Profile Initials */}
          <div className='flex justify-center w-full'>
            <div className='relative w-[100px] h-[100px]'>
              {!isVisitor ? (
                <Avatar
                  isDisabled={isSavingImage}
                  src={isSavingImage ? preview : userDetails?.image}
                  alt='Profile Picture'
                  // fill
                  className={`w-full h-full disabled:cursor-not-allowed shadow-lg transition-all bg-[#3A98BB] ${isSavingImage ? 'opacity-60' : 'hover:shadow-2xl'}`}
                />
              ) : (
                <Avatar
                  src={artistProfile?.image}
                  alt='Artist Profile Picture'
                  // fill
                  className={`w-full h-full shadow-lg transition-all bg-[#3A98BB]`}
                />
              )}

              {!isVisitor && (
                <>
                  <input
                    type='file'
                    disabled={isSavingImage}
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className='hidden disabled:cursor-not-allowed'
                    accept='image/*'
                  />
                  <button
                    disabled={isSavingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className='absolute top-0 right-0 bg-white p-1.5 rounded-full shadow-md text-[#3A98BB] hover:opacity-75 transition-opacity disabled:cursor-not-allowed'
                  >
                    {isSavingImage ? (
                      <LoaderCircle size={16} className='animate-spin' />
                    ) : (
                      <Pencil size={16} />
                    )}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Name */}
          <div className='w-full flex flex-col items-center'>
            <h4 className='uppercase font-bold text-2xl flex items-center gap-2 text-center'>
              {!isVisitor ? userDetails?.name || 'Your Name' : artistProfile?.name}
              <span className='w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white shadow-sm'></span>
            </h4>
          </div>

          {/* Occupation */}
          <div className='flex flex-col items-center gap-2 w-full'>
            <div className='flex items-center gap-2'>
              <p className='text-gray-700 text-[16px] font-medium capitalize text-center'>
                {artistProfile?.position}
              </p>
              {!isVisitor && (
                <button
                  onClick={() => setIsModalOpen(true)}
                  className='text-[#3A98BB] hover:opacity-75 transition-opacity'
                >
                  <Pencil size={18} />
                </button>
              )}
            </div>

            {/* Location */}
            <div className='w-full flex justify-center items-center space-x-2 text-[#767676] text-sm font-medium mt-1 md:justify-start'>
              <IoLocationSharp size={18} />
              <span>{`${artistProfile?.currentCity}, ${artistProfile?.countryOfResidence || 'N/A'}`}</span>
            </div>

            {/* Rating */}
            <div className='flex items-center gap-2 mt-2 w-full justify-center'>
              <div className='flex gap-0.5 flex-shrink-0'>
                {[...Array(5)].map((_, i) => (
                  <FaStar
                    key={i}
                    size={15}
                    className={
                      i < userDetails?.reviewCount ? 'text-[#F8B73B]' : 'text-gray-300'
                    }
                  />
                ))}
              </div>
              <div className='flex items-center gap-1.5 text-sm whitespace-nowrap flex-shrink-0'>
                <span className='text-[#222222] font-semibold'>
                  {userDetails?.reviewCount}
                </span>
                <span
                  className='text-[#3A98BB] cursor-pointer hover:underline'
                  onClick={() => setActiveTab('reviews')}
                >
                  (5.0 reviews)
                </span>
              </div>
            </div>

            {isVisitor && (
              <div className='mt-4 w-full'>
                <button
                  onClick={handleRetainArtist}
                  className='w-full px-6 py-2 rounded-full transition-all flex items-center justify-center shadow-md font-proximanova font-medium'
                  style={{
                    background: 'radial-gradient(circle, #EAF9FF 19%, #CCE7F2 100%)',
                    color: '#035A7A',
                  }}
                >
                  Retain Artist
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Brand specific divider if needed */}
      <div className='w-full h-2 bg-[#F1F1F1] lg:hidden'></div>

      {/* Stats */}
      <div className='bg-white w-full py-6 rounded-lg lg:py-6 lg:px-6 px-4 border-y border-[#f1f1f1] lg:border-none'>
        <div className='flex flex-row lg:flex-col justify-center gap-6 lg:gap-4 w-full'>
          <div className='flex flex-row lg:justify-between items-center gap-2 lg:gap-0 text-[#222222] w-full'>
            <h4 className='text-[#767676] text-[14px] lg:text-[15px] font-medium order-2 lg:order-1'>
              Design Collections
            </h4>
            <span className='font-bold text-[18px] order-1 lg:order-2'>
              {artistProfile?.stats?.designCollections || 0}
            </span>
          </div>

          <div className='flex flex-row lg:justify-between items-center gap-2 lg:gap-0 text-[#222222] w-full'>
            <h4 className='text-[#767676] text-[14px] lg:text-[15px] font-medium order-2 lg:order-1'>
              Completed Projects
            </h4>
            <span className='font-bold text-[18px] order-1 lg:order-2'>
              {artistProfile?.stats?.completedProjects || 0}
            </span>
          </div>
        </div>
      </div>

      <div className='w-full h-2 bg-[#F1F1F1] lg:hidden'></div>

      {/* About Me Section */}
      <div className='bg-white lg:bg-[#ffffff] w-full flex flex-col items-start lg:px-6 px-4 py-8 text-left lg:mt-0 rounded-lg shadow-sm mb-10'>
        {/* Heading */}
        <div className='flex items-center w-full justify-between mb-4'>
          <h4 className='text-[28px] text-[#222222] font-bold'>Description</h4>
          {!isVisitor && (
            <button
              onClick={() => setIsAboutModalOpen(true)}
              className='text-[#3A98BB] hover:opacity-75 transition-opacity'
            >
              <Pencil size={18} />
            </button>
          )}
        </div>

        {/* Text Area */}
        <div className='w-full'>
          <p
            className={`text-[#222222] text-sm leading-relaxed ${isExpanded ? '' : 'line-clamp-3'}`}
          >
            {artistProfile?.bio || 'No description available.'}
          </p>
          {artistProfile && artistProfile?.bio?.length > 300 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className='text-[#3A98BB] font-semibold text-sm mt-1 hover:underline'
            >
              {isExpanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>
      </div>
      <EditOccupationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialValue={artistProfile?.position || 'N/A'}
        onSave={handleSaveOccupation}
        updatingOccupation={updatingGeneralProfile}
      />
      <EditAboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
        initialValue={artistProfile?.bio || 'No description available yet.'}
        onSave={handleSaveBio}
        updatingBio={updatingGeneralProfile}
      />
    </div>
  );
};

export default ProfileArtist;
