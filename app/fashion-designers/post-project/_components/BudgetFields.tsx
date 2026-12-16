'use client';

import { Input } from '@heroui/react';
import { Controller, useWatch } from 'react-hook-form';
import { responsiveClasses } from '../_constants';
import {
  formatBudgetDisplay,
  sanitizeBudgetInput,
  toFixedBudget,
} from '../_utils/budget';
import type { Control } from 'react-hook-form';
import type { ProjectFormValues } from '../_types';

interface BudgetFieldsProps {
  control: Control<ProjectFormValues>;
  disabled?: boolean;
}

const MIN_BUDGET = 1000;

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  NGN: '₦',
  EUR: '€',
  GBP: '£',
};

const BudgetFields = ({ control, disabled = false }: BudgetFieldsProps) => {
  const currency = useWatch({ control, name: 'projectCurrency' }) || 'USD';
  const symbol = CURRENCY_SYMBOLS[currency] ?? currency;

  return (
    <Controller
      name='projectBudget'
      control={control}
      rules={{
        required: 'Please enter a budget',
        validate: (value) =>
          (Number.isFinite(Number(value)) && Number(value) >= MIN_BUDGET) ||
          `Budget must be at least ${symbol}${MIN_BUDGET.toLocaleString('en-US')}`,
      }}
      render={({ field, fieldState }) => (
        <Input
          name={field.name}
          ref={field.ref}
          value={formatBudgetDisplay(field.value ?? '')}
          onBlur={() => {
            // Settle on exactly 2 decimals once the person leaves the field
            field.onChange(toFixedBudget(field.value));
            field.onBlur();
          }}
          isDisabled={disabled}
          variant='bordered'
          radius='sm'
          labelPlacement='outside'
          classNames={{
            ...responsiveClasses,
            input:
              'text-[16px] lg:text-[16px] font-sans font-semibold tracking-wide tabular-nums placeholder:text-[#9CA3AF] placeholder:font-normal',
          }}
          className='lg:w-96 w-full'
          errorMessage={fieldState.error?.message}
          isInvalid={!!fieldState.error}
          label={
            <span>
              Budget ({currency}) <span className='text-red-500'>*</span>
            </span>
          }
          startContent={
            <span className='text-[#222222] font-medium text-sm pointer-events-none select-none'>
              {symbol}
            </span>
          }
          placeholder='0.00'
          type='text'
          inputMode='decimal'
          onValueChange={(value) => field.onChange(sanitizeBudgetInput(value))}
        />
      )}
    />
  );
};

export default BudgetFields;
