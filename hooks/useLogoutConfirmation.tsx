'use client';

import { addToast, useDisclosure } from '@heroui/react';
import ConfirmDeleteModal from '@/app/artist-page/personal-details/_components/ConfirmDeleteModal';
import { logoutAndClearUserData } from '@/lib/logout';
import { getErrorMessage } from '@/utils/utils';
import { useState } from 'react';

export function useLogoutConfirmation() {
  const modal = useDisclosure();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const requestLogout = () => {
    if (!isLoggingOut) modal.onOpen();
  };

  const confirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutAndClearUserData();
    } catch (error) {
      addToast({
        title: 'Unable to log out',
        description: getErrorMessage(error, 'Please try again.'),
        color: 'danger',
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return {
    requestLogout,
    logoutConfirmationModal: (
      <ConfirmDeleteModal
        isOpen={modal.isOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen && !isLoggingOut) modal.onClose();
        }}
        onConfirm={confirmLogout}
        isLoading={isLoggingOut}
        confirmLabel='Log out'
        title='Confirm logout'
        message='Are you sure you want to log out?'
      />
    ),
  };
}
