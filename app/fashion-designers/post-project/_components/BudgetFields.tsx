'use client';

import { Input } from '@heroui/react';
import { Controller } from 'react-hook-form';
import { responsiveClasses } from '../_constants';
import type { Control } from 'react-hook-form';
import type { ProjectFormValues } from '../_types';

interface BudgetFieldsProps {
  control: Control<ProjectFormValues>;
  disabled?: boolean;
}

const MIN_BUDGET = 1000;

// Digits with an optional single decimal point (positive numbers only)
const POSITIVE_NUMBER = /^\d*\.?\d*$/;

const BudgetFields = ({ control, disabled = false }: BudgetFieldsProps) => (
  <Controller
    name='projectBudget'
    control={control}
    rules={{
      required: 'Please enter a budget',
      validate: (value) =>
        (Number.isFinite(Number(value)) && Number(value) >= MIN_BUDGET) ||
        'Budget must be at least ₦1,000',
    }}
    render={({ field, fieldState }) => (
      <Input
        name={field.name}
        ref={field.ref}
        value={field.value ?? ''}
        onBlur={field.onBlur}
        isDisabled={disabled}
        variant='bordered'
        radius='sm'
        labelPlacement='outside'
        classNames={responsiveClasses}
        className='lg:w-96 w-full'
        errorMessage={fieldState.error?.message}
        isInvalid={!!fieldState.error}
        label={
          <span>
            Budget <span className='text-red-500'>*</span>
          </span>
        }
        startContent={
          <span className='text-[#222222] font-medium text-sm pointer-events-none select-none'>
            $
          </span>
        }
        placeholder='0.00'
        type='text'
        inputMode='decimal'
        onValueChange={(value) => {
          if (POSITIVE_NUMBER.test(value)) field.onChange(value);
        }}
      />
    )}
  />
);

export default BudgetFields;
