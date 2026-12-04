import type { AuthUser } from '@/types/api';
import { ApiError, http } from './client';

interface UserInfoResponse {
  id: number;
  username: string;
  email: string;
  roles: string[];
  /** Present on /signin only. We never read, store or send it: the HttpOnly cookie is the session. */
  jwtToken?: string | null;
}

const toUser = ({ id, username, email, roles }: UserInfoResponse): AuthUser => ({ id, username, email, roles: roles ?? [] });

/** GET /api/auth/user. Returns null when there is no valid session (401 is the normal logged-out answer). */
export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const { data } = await http.get<UserInfoResponse>('/api/auth/user', { skipAuthRedirect: true });
    return toUser(data);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return null;
    throw e;
  }
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const { data } = await http.post<UserInfoResponse>('/api/auth/signin', { email, password }, { skipAuthRedirect: true });
  return toUser(data);
}

export async function signUp(input: { username: string; email: string; password: string }): Promise<void> {
  await http.post('/api/auth/signup', input, { skipAuthRedirect: true });
}

export async function signOut(): Promise<void> {
  await http.post('/api/auth/signout', undefined, { skipAuthRedirect: true });
}
