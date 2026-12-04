import { useForm } from 'react-hook-form';
import type { Address, AddressInput } from '@/types/api';
import { ApiError } from '@/services/api/client';
import { Button } from '@/components/common/Button';
import { Field } from '@/components/common/Field';
import { Notice } from '@/components/common/Feedback';
import { useState } from 'react';

interface Props {
  initial?: Address;
  submitLabel?: string;
  onSubmit: (values: AddressInput) => Promise<void>;
  onCancel?: () => void;
}

// Constraints are copied from the backend's Address entity so users see errors before the round trip.
const req = (label: string, min: number, max?: number) => ({
  required: `${label} is required`,
  minLength: { value: min, message: `${label} must be at least ${min} characters` },
  ...(max ? { maxLength: { value: max, message: `${label} can be at most ${max} characters` } } : {}),
});

export function AddressForm({ initial, submitLabel = 'Save address', onSubmit, onCancel }: Props) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<AddressInput>({
    defaultValues: initial ?? { street: '', buildingName: '', city: '', state: '', country: '', pincode: '', phoneNumber: '' },
  });
  const [formError, setFormError] = useState<string | null>(null);

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await onSubmit({ ...values, pincode: values.pincode.trim(), phoneNumber: values.phoneNumber.trim() });
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) {
        let any = false;
        for (const [k, msg] of Object.entries(e.fieldErrors)) {
          if (k in values) {
            setError(k as keyof AddressInput, { message: msg });
            any = true;
          }
        }
        if (!any) setFormError(e.message);
      } else setFormError(e instanceof Error ? e.message : 'Could not save the address');
    }
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {formError && <Notice tone="error" className="sm:col-span-2">{formError}</Notice>}
      <Field label="Building or flat" error={errors.buildingName?.message} className="sm:col-span-2">
        <input className="input" autoComplete="address-line2" {...register('buildingName', req('Building name', 5, 50))} />
      </Field>
      <Field label="Street" error={errors.street?.message} className="sm:col-span-2">
        <input className="input" autoComplete="address-line1" {...register('street', req('Street', 5, 100))} />
      </Field>
      <Field label="City" error={errors.city?.message}>
        <input className="input" autoComplete="address-level2" {...register('city', req('City', 4, 50))} />
      </Field>
      <Field label="State" error={errors.state?.message}>
        <input className="input" autoComplete="address-level1" {...register('state', req('State', 4, 50))} />
      </Field>
      <Field label="Country" error={errors.country?.message}>
        <input className="input" autoComplete="country-name" {...register('country', req('Country', 4, 50))} />
      </Field>
      <Field label="PIN or postal code" error={errors.pincode?.message}>
        <input className="input" inputMode="text" autoComplete="postal-code" {...register('pincode', { required: 'Postal code is required', minLength: { value: 5, message: 'Postal code must be 5 to 12 characters' }, maxLength: { value: 12, message: 'Postal code must be 5 to 12 characters' } })} />
      </Field>
      <Field label="Phone number" error={errors.phoneNumber?.message} hint="10 to 15 digits" className="sm:col-span-2">
        <input className="input" inputMode="tel" autoComplete="tel" {...register('phoneNumber', { required: 'Phone number is required', pattern: { value: /^\+?[0-9\s-]{10,16}$/, message: 'Enter 10 to 15 digits' } })} />
      </Field>
      <div className="flex gap-3 sm:col-span-2">
        <Button type="submit" loading={isSubmitting}>{submitLabel}</Button>
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}
