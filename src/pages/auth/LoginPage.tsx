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

interface Values { email: string; password: string }

export default function LoginPage() {
  useDocumentTitle('Sign in');
  const [sp] = useSearchParams();
  const redirect = safeRedirect(sp.get('redirect'));
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const login = useAuth((s) => s.login);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>();

  if (user) return <Navigate to={redirect} replace />;

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setError(null);
    try {
      await login(email, password);
      navigate(redirect, { replace: true });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not sign in');
    }
  });

  return (
    <div className="container-page flex justify-center py-12 sm:py-20">
      <div className="w-full max-w-sm">
        <h1 className="h-display text-3xl sm:text-4xl">Sign in</h1>
        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          {error && <Notice tone="error">{error}</Notice>}
          <Field label="Email" error={errors.email?.message}>
            <input type="email" className="input" autoComplete="email" {...register('email', { required: 'Enter your email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
          </Field>
          <Field label="Password" error={errors.password?.message}>
            <input type="password" className="input" autoComplete="current-password" {...register('password', { required: 'Enter your password' })} />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Sign in</Button>
        </form>
        <p className="mt-6 text-base text-ink-soft">
          New to CosmicLife? <Link to={`/register?redirect=${encodeURIComponent(redirect)}`} className="link text-ink">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
