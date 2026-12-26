'use client';

/** Next.js App Router page for route "/login". */

import { PublicLayout } from '@/components/Layout';
import { LoginPage } from '@/views/AuthPages';
import { ErrorPage } from '@/views/PublicPages';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { formatLabel, getDashboardPathForRole } from '@/lib/api';
export default function Page() {
  const { user } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (user) router.replace(getDashboardPathForRole(user.role));
  }, [user, router]);
  return (
    <PublicLayout>
      {user ? (
        <ErrorPage
          code='200'
          title='Already signed in'
          message={'You are logged in as ' + user.name + ' (' + formatLabel(user.role) + ').'}
          actionLabel='Open Dashboard'
          actionTo={getDashboardPathForRole(user.role)}
        />
      ) : (
        <LoginPage />
      )}
    </PublicLayout>
  );
}
