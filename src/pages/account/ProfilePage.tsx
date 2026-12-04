import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';
import { Button } from '@/components/common/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function ProfilePage() {
  useDocumentTitle('Profile');
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <section aria-labelledby="profile">
      <h2 id="profile" className="mb-5 text-xl font-medium">Profile</h2>
      <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-8 gap-y-3 text-base">
        <dt className="text-ink-mute">Name</dt><dd>{user.username}</dd>
        <dt className="text-ink-mute">Email</dt><dd className="break-all">{user.email}</dd>
      </dl>
      <Button variant="secondary" className="mt-8" onClick={async () => { await logout(); navigate('/'); }}>Sign out</Button>
    </section>
  );
}
