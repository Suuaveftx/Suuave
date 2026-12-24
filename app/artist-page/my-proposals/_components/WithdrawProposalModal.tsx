'use client';

import { Button, Modal, ModalBody, ModalContent, ModalFooter } from '@heroui/react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

type WithdrawProposalModalProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onConfirm: () => void;
  /** True while the withdraw request is in flight. */
  isPending?: boolean;
  /** Shown inside the modal when the request fails, so the artist can retry. */
  errorMessage?: string;
  projectTitle?: string;
  /** Wording overrides: the list calls this "Delete", the details pages call it "Withdraw". */
  title?: string;
  message?: string;
  confirmText?: string;
};

// The modal stays open until the request finishes. On failure it shows the
// reason and lets the artist try again instead of silently closing.
const WithdrawProposalModal = ({
  isOpen,
  onOpenChange,
  onConfirm,
  isPending = false,
  errorMessage,
  projectTitle,
  title = 'Withdraw Proposal?',
  message,
  confirmText = 'Yes, Withdraw',
}: WithdrawProposalModalProps) => (
  <Modal
    isOpen={isOpen}
    onOpenChange={onOpenChange}
    isDismissable={!isPending}
    isKeyboardDismissDisabled={isPending}
    hideCloseButton
    placement='center'
    size='md'
    classNames={{ base: 'max-w-[400px] p-2', backdrop: 'bg-[#222222]/40' }}
  >
    <ModalContent className='rounded-2xl font-satoshi'>
      {(onClose) => (
        <>
          <ModalBody className='flex flex-col items-center gap-4 pt-8 text-center'>
            <div className='flex h-16 w-16 items-center justify-center rounded-full bg-red-50'>
              <ExclamationTriangleIcon className='h-8 w-8 text-red-500' />
            </div>
            <div className='space-y-2'>
              <h2 className='text-xl font-bold text-[#222222]'>{title}</h2>
              <p className='text-sm leading-relaxed text-[#767676]'>
                {message ?? (
                  <>
                    {projectTitle ? (
                      <>
                        Are you sure you want to withdraw your proposal for{' '}
                        <strong>&quot;{projectTitle}&quot;</strong>?
                      </>
                    ) : (
                      'Are you sure you want to withdraw your proposal?'
                    )}{' '}
                    This action cannot be undone.
                  </>
                )}
              </p>
            </div>
            {errorMessage && (
              <p
                role='alert'
                className='w-full rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700'
              >
                {errorMessage}
              </p>
            )}
          </ModalBody>
          <ModalFooter className='flex gap-3 pb-6 pt-6'>
            <Button
              variant='flat'
              onPress={onClose}
              isDisabled={isPending}
              className='flex-1 rounded-full bg-[#F0F0F0] py-6 font-semibold text-[#767676]'
            >
              Cancel
            </Button>
            <Button
              onPress={onConfirm}
              isLoading={isPending}
              className='flex-1 rounded-full bg-[radial-gradient(circle,#EAF9FF_19%,#CCE7F2_100%)] py-6 font-semibold text-[#035A7A] shadow-md'
            >
              {errorMessage ? 'Try again' : confirmText}
            </Button>
          </ModalFooter>
        </>
      )}
    </ModalContent>
  </Modal>
);

export default WithdrawProposalModal;
