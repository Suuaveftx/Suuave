'use client';

const REGISTRATION_DETAILS_KEY = 'suuave-registration-details';

export type RegistrationDetails = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
};

export function saveRegistrationDetails(details: RegistrationDetails) {
  sessionStorage.setItem(REGISTRATION_DETAILS_KEY, JSON.stringify(details));
}

export function getRegistrationDetails(): RegistrationDetails | null {
  const storedDetails = sessionStorage.getItem(REGISTRATION_DETAILS_KEY);
  if (!storedDetails) return null;

  let details: unknown;
  try {
    details = JSON.parse(storedDetails);
  } catch (error) {
    console.error('Unable to parse saved registration details', error);
    sessionStorage.removeItem(REGISTRATION_DETAILS_KEY);
    return null;
  }

  if (typeof details !== 'object' || details === null) {
    sessionStorage.removeItem(REGISTRATION_DETAILS_KEY);
    return null;
  }

  const values = details as Record<string, unknown>;
  if (
    typeof values.firstName !== 'string' ||
    typeof values.lastName !== 'string' ||
    typeof values.username !== 'string' ||
    typeof values.email !== 'string'
  ) {
    sessionStorage.removeItem(REGISTRATION_DETAILS_KEY);
    return null;
  }

  return {
    firstName: values.firstName,
    lastName: values.lastName,
    username: values.username,
    email: values.email,
  };
}

export function clearRegistrationDetails() {
  sessionStorage.removeItem(REGISTRATION_DETAILS_KEY);
}
