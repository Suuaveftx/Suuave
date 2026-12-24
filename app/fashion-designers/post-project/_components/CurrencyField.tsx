'use client';

import { Select, SelectItem } from '@heroui/react';
import { Controller, useWatch } from 'react-hook-form';
import type { Control } from 'react-hook-form';
import { CURRENCIES, responsiveClasses } from '../_constants';
import type { ProjectFormValues } from '../_types';

interface CurrencyFieldProps {
  control: Control<ProjectFormValues>;
  disabled?: boolean;
}

const CurrencyField = ({ control, disabled = false }: CurrencyFieldProps) => {
  const current = useWatch({ control, name: 'projectCurrency' });
  // Only USD is offered. An older project saved in another currency still shows
  // its own currency (read-only) instead of an empty dropdown.
  const options = current && !CURRENCIES.includes(current) ? [current] : CURRENCIES;

  return (
    <Controller
      name='projectCurrency'
      control={control}
      rules={{ required: 'Please select a currency' }}
      render={({ field, fieldState }) => (
        <Select
          label={
            <span>
              Currency <span className='text-red-500'>*</span>
            </span>
          }
          labelPlacement='outside'
          variant='bordered'
          radius='sm'
          classNames={responsiveClasses}
          className='lg:w-96 w-full'
          disallowEmptySelection
          selectedKeys={field.value ? [field.value] : []}
          onSelectionChange={(keys) => {
            const next = Array.from(keys)[0];
            if (next) field.onChange(String(next));
          }}
          onBlur={field.onBlur}
          isDisabled={disabled}
          errorMessage={fieldState.error?.message}
          isInvalid={!!fieldState.error}
        >
          {options.map((code) => (
            <SelectItem key={code}>{code}</SelectItem>
          ))}
        </Select>
      )}
    />
  );
};

export default CurrencyField;
