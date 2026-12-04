import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/features/auth/useAuth';
import { ApiError } from '@/services/api/client';
import { Button } from '@/components/common/Button';
import { Field } from '@/components/common/Field';
import { Notice } from '@/components/common/Feedback';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { safeRedirect } from '@/routes/redirect';

interface Values { username: string; email: string; password: string; confirm: string }

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const [sp] = useSearchParams();
  const redirect = safeRedirect(sp.get('redirect'));
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const registerUser = useAuth((s) => s.register);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, watch, setError: setFieldError, formState: { errors, isSubmitting } } = useForm<Values>();

  if (user) return <Navigate to={redirect} replace />;

  const onSubmit = handleSubmit(async ({ username, email, password }) => {
    setError(null);
    try {
      await registerUser({ username, email, password });
      navigate(redirect, { replace: true });
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors) {
        let any = false;
        for (const [k, msg] of Object.entries(e.fieldErrors)) if (['username', 'email', 'password'].includes(k)) { setFieldError(k as keyof Values, { message: msg }); any = true; }
        if (!any) setError(e.message);
      } else setError(e instanceof Error ? e.message : 'Could not create the account');
    }
  });

  return (
    <div className="container-page flex justify-center py-12 sm:py-20">
      <div className="w-full max-w-sm">
        <h1 className="h-display text-3xl sm:text-4xl">Create account</h1>
        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          {error && <Notice tone="error">{error}</Notice>}
          <Field label="Name" error={errors.username?.message} hint="3 to 20 characters">
            <input className="input" autoComplete="username" {...register('username', { required: 'Choose a name', minLength: { value: 3, message: 'At least 3 characters' }, maxLength: { value: 20, message: 'At most 20 characters' } })} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <input type="email" className="input" autoComplete="email" {...register('email', { required: 'Enter your email', maxLength: { value: 50, message: 'At most 50 characters' }, pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
          </Field>
          <Field label="Password" error={errors.password?.message} hint="6 to 40 characters">
            <input type="password" className="input" autoComplete="new-password" {...register('password', { required: 'Choose a password', minLength: { value: 6, message: 'At least 6 characters' }, maxLength: { value: 40, message: 'At most 40 characters' } })} />
          </Field>
          <Field label="Confirm password" error={errors.confirm?.message}>
            <input type="password" className="input" autoComplete="new-password" {...register('confirm', { required: 'Repeat your password', validate: (v) => v === watch('password') || 'Passwords do not match' })} />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Create account</Button>
        </form>
        <p className="mt-6 text-base text-ink-soft">
          Already have an account? <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="link text-ink">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
