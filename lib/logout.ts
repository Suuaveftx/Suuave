'use client';

import { signOut } from '@/app/actions/services';
import { clearBrowserQueryCache } from '@/components/QueryProvider';

export async function logoutAndClearUserData() {
  await signOut();
  clearBrowserQueryCache();
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.location.replace('/auth/login');
}
