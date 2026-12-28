import React, { Dispatch, SetStateAction, useState } from 'react';
import { X, Plus, LoaderCircle } from 'lucide-react';
import { addToast, Button, Input as HeroInput, useDisclosure } from '@heroui/react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import FormLabel from '@/components/ui/FormLabel';
import Image from 'next/image';
import { useDeleteArtistCertification } from '../queries/artist-profile-queries';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import { useUploadFile } from '@/lib/api-integration-helper';

type AwardsCertificationPropType = {
  setSelected: Dispatch<SetStateAction<string>>;
  setHoveredField: Dispatch<SetStateAction<string>>;
  profileId: string;
  onSubmit: () => Promise<void>;
  isSubmitting?: boolean;
  isEdit?: boolean;
  submitHref?: string;
};

const AwardsCertification = ({
  setSelected,
  setHoveredField,
  isEdit = false,
  submitHref = '/artist-page/profile-for-artist',
  profileId,
  onSubmit,
  isSubmitting = false,
}: AwardsCertificationPropType) => {
  const { control, register, trigger, setValue, getValues, watch } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'awards',
  });

  const watchedAwards = watch('awards');
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [pendingRemovalIndex, setPendingRemovalIndex] = useState(null);
  const deleteModal = useDisclosure();
  const uploadMutation = useUploadFile();
  const deleteMutation = useDeleteArtistCertification();

  const skipAwards = async () => {
    setValue('awards', [], { shouldDirty: true, shouldValidate: true });
    await onSubmit();
  };

  const handleFileChange = async (index, e) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast({
        title: 'Unsupported file',
        description: 'Please select an image file for the certificate.',
        color: 'danger',
      });
      return;
    }

    setUploadingIndex(index);
    const previewPath = `awards.${index}.previews`;
    const previousPreviews = getValues(previewPath) || [];
    const localPreview = URL.createObjectURL(file);
    setValue(previewPath, [localPreview], { shouldDirty: true });
    try {
      const uploadedFile = await uploadMutation.mutateAsync({
        file,
        fileableType: 'certificate',
        fileableId: profileId || `${Date.now()}`,
      });
      setValue(previewPath, [uploadedFile.storage_url], {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue(`awards.${index}.documentUrl`, uploadedFile.storage_url, {
        shouldDirty: true,
        shouldValidate: true,
      });
      addToast({
        title: 'Certificate uploaded',
        color: 'success',
      });
    } catch (error) {
      setValue(previewPath, previousPreviews, {
        shouldDirty: true,
        shouldValidate: true,
      });
      addToast({
        title: 'Certificate upload failed',
        description:
          error?.response?.data?.message || error?.message || 'Please try again.',
        color: 'danger',
      });
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploadingIndex(null);
    }
  };

  const removeImage = (awardIndex, imageIndex) => {
    const previewPath = `awards.${awardIndex}.previews`;
    const currentPreviews = getValues(previewPath) || [];
    const updatedPreviews = currentPreviews.filter((_, i) => i !== imageIndex);
    setValue(previewPath, updatedPreviews, { shouldDirty: true, shouldValidate: true });
    setValue(`awards.${awardIndex}.documentUrl`, updatedPreviews.at(-1) || '', {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const confirmRemoveCertification = async () => {
    const award = getValues(`awards.${pendingRemovalIndex}`);
    if (!award) return;

    try {
      if (award.id) await deleteMutation.mutateAsync(award.id);
      remove(pendingRemovalIndex);
      deleteModal.onClose();
      setPendingRemovalIndex(null);
      addToast({
        title: award.id ? 'Certification deleted' : 'Certification removed',
        description: award.id
          ? 'The certification has been deleted from your profile.'
          : 'The unsaved certification has been removed.',
        color: 'success',
      });
    } catch (error) {
      addToast({
        title: 'Unable to delete certification',
        description:
          error?.response?.data?.message || error?.message || 'Please try again.',
        color: 'danger',
      });
    }
  };

  return (
    <div className='bg-[#FAFAFA] border border-[#DEDEDE] rounded-2xl p-3 md:p-6 w-full h-full'>
      {/* Header row: title + Add button */}
      <div className='flex items-start justify-between gap-3 flex-wrap'>
        <div>
          <h1 className='text-[#222222] font-bold text-2xl md:text-[28px] leading-tight'>
            Awards/Certifications
          </h1>
          <p className='text-[#767676] font-normal text-base mt-1'>
            Add any relevant awards or certifications (optional).
          </p>
        </div>
        <button
          type='button'
          onClick={() => append({ name: '', issuedBy: '', previews: [] })}
          className='flex items-center gap-1 border border-[#3A98BB] text-[#3A98BB] rounded-full px-4 py-2 text-sm font-semibold hover:bg-[#EAF9FF] transition-colors mt-1'
        >
          <Plus size={16} />
          Add
        </button>
      </div>

      <section className='space-y-6 mt-5'>
        {fields.map((field, index) => (
          <div
            key={field.id}
            className='border border-[#DEDEDE] rounded-xl p-4 space-y-6 relative'
          >
            {/* Remove entry (only if more than one) */}
            {(fields.length > 1 || watchedAwards[index]?.id) && (
              <button
                type='button'
                onClick={() => {
                  setPendingRemovalIndex(index);
                  deleteModal.onOpen();
                }}
                disabled={uploadingIndex !== null || deleteMutation.isPending}
                aria-label={`Remove ${watchedAwards[index]?.name || 'certification'}`}
                className='absolute top-3 right-3 bg-white border border-[#D1D1D1] rounded-full p-1 shadow-sm hover:bg-red-50 transition-colors'
              >
                <X size={14} className='text-red-500' />
              </button>
            )}

            {/* Name of Award/Certificate */}
            <div
              className='w-full flex flex-col gap-2'
              onMouseEnter={() => setHoveredField('Name')}
              onMouseLeave={() => setHoveredField(null)}
            >
              <FormLabel
                required={false}
                htmlFor={`awardName-${index}`}
                text='Name Of Award/Certificate'
              />
              <HeroInput
                id={`awardName-${index}`}
                placeholder='Eg Best Illustrator Award'
                variant='bordered'
                classNames={{
                  inputWrapper:
                    'bg-transparent border-[#D1D1D1] data-[hover=true]:!border-[#3A98BB] data-[focus=true]:!border-[#3A98BB] hover:!border-[#3A98BB] focus-within:!border-[#3A98BB] hover:!border-[1px] focus-within:!border-[1px] data-[hover=true]:!border-[1px] data-[focus=true]:!border-[1px]',
                  input: 'text-black text-base',
                }}
                {...register(`awards.${index}.name`)}
              />
            </div>

            {/* Awarded/Issued by */}
            <div
              className='w-full flex flex-col gap-2'
              onMouseEnter={() => setHoveredField('Issued/Awarded by')}
              onMouseLeave={() => setHoveredField(null)}
            >
              <FormLabel
                required={false}
                htmlFor={`issuedBy-${index}`}
                text='Awarded/Issued By'
              />
              <HeroInput
                id={`issuedBy-${index}`}
                placeholder='Organization that issued/awarded'
                variant='bordered'
                classNames={{
                  inputWrapper:
                    'bg-transparent border-[#D1D1D1] data-[hover=true]:!border-[#3A98BB] data-[focus=true]:!border-[#3A98BB] hover:!border-[#3A98BB] focus-within:!border-[#3A98BB] hover:!border-[1px] focus-within:!border-[1px] data-[hover=true]:!border-[1px] data-[focus=true]:!border-[1px]',
                  input: 'text-black text-base',
                }}
                {...register(`awards.${index}.issuedBy`)}
              />
            </div>

            {/* Upload Certificate/Award */}
            <div
              className='w-full flex flex-col gap-2'
              onMouseEnter={() => setHoveredField(' Upload Certificate/Award')}
              onMouseLeave={() => setHoveredField(null)}
            >
              <FormLabel
                required={false}
                htmlFor={`cert-${index}`}
                text='Upload Certificate/Award'
              />
              <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
                {watchedAwards[index]?.previews?.map((src, pi) => (
                  <div
                    key={pi}
                    className='relative w-full h-32 rounded-lg overflow-hidden border border-[#D1D1D1]'
                  >
                    <label
                      htmlFor={`cert-${field.id}`}
                      className='group absolute inset-0 block cursor-pointer'
                      aria-label='Replace certificate image'
                    >
                      <Image
                        src={src}
                        alt={`award-${index}-certificate-${pi}`}
                        fill
                        unoptimized
                        className={`object-cover transition-opacity ${
                          uploadingIndex === index
                            ? 'opacity-40'
                            : 'group-hover:brightness-75'
                        }`}
                      />
                      {uploadingIndex === index ? (
                        <span
                          className='absolute inset-0 flex items-center justify-center bg-black/10 text-white'
                          role='status'
                          aria-label='Uploading certificate image'
                        >
                          <LoaderCircle size={30} className='animate-spin' />
                        </span>
                      ) : (
                        <span className='absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100'>
                          Replace image
                        </span>
                      )}
                      <input
                        id={`cert-${field.id}`}
                        type='file'
                        accept='image/*'
                        onChange={(e) => handleFileChange(index, e)}
                        className='sr-only'
                        disabled={uploadingIndex !== null}
                        aria-label='Choose replacement certificate image'
                      />
                    </label>
                    <button
                      type='button'
                      onClick={() => removeImage(index, pi)}
                      disabled={uploadingIndex !== null}
                      className='absolute top-1 right-1 bg-white/80 hover:bg-white rounded-full p-1 shadow-sm transition-colors'
                    >
                      <X size={14} className='text-red-500' />
                    </button>
                  </div>
                ))}
                {(!watchedAwards[index]?.previews ||
                  watchedAwards[index].previews.length === 0) && (
                  <label
                    htmlFor={`cert-${field.id}`}
                    className={`relative flex flex-col items-center justify-center gap-1 w-full h-32 rounded-lg border border-dashed border-[#3A98BB] bg-[#F4FBFE] ${
                      uploadingIndex !== null
                        ? 'cursor-not-allowed opacity-60'
                        : 'cursor-pointer'
                    }`}
                  >
                    {uploadingIndex === index ? (
                      <>
                        <Image
                          src='/svg/paper-clip.svg'
                          alt=''
                          width={20}
                          height={20}
                          className='opacity-40'
                        />
                        <span
                          className='absolute inset-0 flex items-center justify-center text-[#035A7A]'
                          role='status'
                          aria-label='Uploading certificate image'
                        >
                          <LoaderCircle size={24} className='animate-spin' />
                        </span>
                      </>
                    ) : (
                      <>
                        <Image src='/svg/paper-clip.svg' alt='' width={20} height={20} />
                        <p className='text-[#3A98BB] font-medium text-xs text-center px-2'>
                          Upload Certificate
                        </p>
                      </>
                    )}
                    <input
                      id={`cert-${field.id}`}
                      type='file'
                      accept='image/*'
                      onChange={(e) => handleFileChange(index, e)}
                      className='sr-only'
                      disabled={uploadingIndex !== null}
                      aria-label='Choose certificate image'
                    />
                  </label>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Action buttons */}
        <div className='w-full flex flex-col md:flex-row items-center justify-between mt-12 gap-4'>
          {isEdit && onSubmit ? (
            <div className='w-full flex flex-col md:flex-row items-center justify-between gap-4'>
              <button
                onClick={() => setSelected('ProfessionalInformation')}
                disabled={isSubmitting}
                className='flex items-center justify-center cursor-pointer disabled:cursor-default px-6 py-2 border border-[#3A98BB] text-[#3A98BB] rounded-3xl w-full md:w-auto font-semibold hover:bg-[#EAF9FF] transition-colors'
              >
                Previous
              </button>
              <Button
                type='button'
                onPress={async () => {
                  const isValid = await trigger();
                  if (isValid) await onSubmit();
                }}
                isLoading={isSubmitting}
                isDisabled={
                  isSubmitting || uploadingIndex !== null || deleteMutation.isPending
                }
                className='flex items-center justify-center w-full md:w-auto text-[#035A7A] font-semibold rounded-[40px] px-12 py-2 bg-[radial-gradient(circle_at_center,#EAF9FF,#CCE7F2)] shadow-[0px_4px_12px_rgba(3,90,122,0.1)]'
              >
                Update
              </Button>
            </div>
          ) : isEdit ? (
            <div className='w-full flex flex-col md:flex-row items-center justify-between gap-4'>
              <button
                onClick={() => setSelected('ProfessionalInformation')}
                className='flex items-center justify-center cursor-pointer disabled:cursor-default px-6 py-2 border border-[#3A98BB] text-[#3A98BB] rounded-3xl w-full md:w-auto font-semibold hover:bg-[#EAF9FF] transition-colors'
                disabled={
                  isSubmitting || uploadingIndex !== null || deleteMutation.isPending
                }
              >
                Previous
              </button>
              <a
                href={submitHref}
                onClick={async (e) => {
                  const isValid = await trigger('awards');
                  if (!isValid) e.preventDefault();
                }}
                className='flex items-center justify-center w-full md:w-auto text-[#035A7A] font-semibold rounded-[40px] px-12 py-2.5 bg-[radial-gradient(circle_at_center,#EAF9FF,#CCE7F2)] shadow-[0px_4px_12px_rgba(3,90,122,0.1)]'
              >
                Update
              </a>
            </div>
          ) : (
            <>
              <button
                onClick={() => setSelected('ProfessionalInformation')}
                className='flex items-center justify-center cursor-pointer disabled:cursor-default px-6 py-2 border border-[#3A98BB] text-[#3A98BB] rounded-3xl w-full md:w-auto font-semibold hover:bg-[#EAF9FF] transition-colors'
                disabled={
                  isSubmitting || uploadingIndex !== null || deleteMutation.isPending
                }
              >
                Previous
              </button>
              <div className='flex flex-col md:flex-row items-center justify-center md:justify-end gap-3 w-full md:w-auto'>
                <button
                  type='button'
                  onClick={skipAwards}
                  disabled={
                    isSubmitting || uploadingIndex !== null || deleteMutation.isPending
                  }
                  className='flex items-center justify-center w-full md:w-auto bg-transparent border border-[#3A98BB] text-[#3A98BB] font-semibold rounded-[40px] px-12 py-2.5 hover:bg-[#EAF9FF] transition-colors shadow-none'
                >
                  Skip
                </button>
                <Button
                  onPress={async () => {
                    const isValid = await trigger('awards');
                    if (isValid) {
                      onSubmit();
                    }
                  }}
                  isLoading={isSubmitting}
                  isDisabled={
                    isSubmitting || uploadingIndex !== null || deleteMutation.isPending
                  }
                  className='flex items-center justify-center w-full md:w-auto text-[#035A7A] font-semibold rounded-[40px] px-12 py-2.5 bg-[radial-gradient(circle_at_center,#EAF9FF,#CCE7F2)] shadow-[0px_4px_12px_rgba(3,90,122,0.1)]'
                >
                  Submit
                </Button>
              </div>
            </>
          )}
        </div>
      </section>

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        onOpenChange={(isOpen: boolean) => {
          deleteModal.onOpenChange();
          if (!isOpen) setPendingRemovalIndex(null);
        }}
        title='Remove certification?'
        message={
          pendingRemovalIndex !== null && getValues(`awards.${pendingRemovalIndex}.id`)
            ? 'This certification will be permanently removed from your profile.'
            : 'This unsaved certification will be removed.'
        }
        isLoading={deleteMutation.isPending}
        onConfirm={confirmRemoveCertification}
      />
    </div>
  );
};

export default AwardsCertification;
