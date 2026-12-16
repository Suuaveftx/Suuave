import axios from 'axios';
import type { FieldPath } from 'react-hook-form';
import type { ProjectFormValues } from '../_types';

type SubmissionField = FieldPath<ProjectFormValues>;

const FIELD_MAP: Record<string, SubmissionField> = {
  title: 'projectTitle',
  description: 'projectDetails',
  skillsRequired: 'fashionDesignerSkills',
  designStyle: 'designStyles',
  budget: 'projectBudget',
  projectTimeframe: 'projectTimeframe',
  currency: 'projectCurrency',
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
  const response = axios.isAxiosError(error) ? error.response?.data : null;
  const result = {
    message: response?.message ?? '',
    skills: '',
    styles: '',
    fields: [] as Array<[SubmissionField, string]>,
  };
  const apiErrors = response?.errors;

  if (!Array.isArray(apiErrors)) return result;

  apiErrors.forEach(({ field, message }) => {
    const mapped = FIELD_MAP[field];
    if (!mapped) return;
    if (mapped === 'fashionDesignerSkills') result.skills = message;
    else if (mapped === 'designStyles') result.styles = message;
    else result.fields.push([mapped, message]);
  });
  return result;
};
