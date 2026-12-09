import axios from 'axios';
import type { FieldPath } from 'react-hook-form';
import type { ProjectFormValues } from '../_types';

type SubmissionField = FieldPath<ProjectFormValues>;

const FIELD_MAP: Record<string, [SubmissionField, string]> = {
  title: ['projectTitle', 'Please enter a title.'],
  description: ['projectDetails', 'Description must be at least 50 characters.'],
  skillsRequired: ['fashionDesignerSkills', 'Add at least one required skill.'],
  designStyle: ['designStyles', 'Add at least one design style.'],
  budget: ['projectBudget', 'Budget must be at least $1,000.'],
  projectTimeframe: ['projectTimeframe', 'Enter a valid timeframe.'],
  currency: ['projectCurrency', 'Select a currency.'],
};

/**
 * Turns an API error into a plain object the form can apply:
 * { message, skills, styles, fields: [[fieldName, message], ...] }
 */
interface SubmissionErrors {
  message: string;
  skills: string;
  styles: string;
  fields: Array<[SubmissionField, string]>;
}

export const getSubmissionErrors = (error: unknown): SubmissionErrors => {
  const result = { message: '', skills: '', styles: '', fields: [] };
  const apiErrors = axios.isAxiosError(error) ? error.response?.data?.errors : null;

  if (!Array.isArray(apiErrors) || apiErrors.length === 0) {
    result.message = 'We could not publish the project. Please check the form and try again.';
    return result;
  }

  apiErrors.forEach(({ field }) => {
    const mapped = FIELD_MAP[field];
    if (!mapped) return;
    const [name, message] = mapped;
    if (name === 'fashionDesignerSkills') result.skills = message;
    else if (name === 'designStyles') result.styles = message;
    else result.fields.push([name, message]);
  });

  if (!result.skills && !result.styles && result.fields.length === 0) {
    result.message = 'Some project details could not be accepted. Please review the form.';
  }
  return result;
};
