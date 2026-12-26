'use client';
import React from 'react';
import { useAuth } from '../lib/auth';
import { useRouter } from '../lib/router';
import { formatLabel, getDashboardPathForRole } from '../lib/api';
import { DashboardLayout, PublicLayout } from './Layout';
import { ErrorPage } from '../views/PublicPages';
import type { UserRole } from '../types';

export function ProtectedShell({
  roles,
  title,
  breadcrumb,
  children,
}: {
  roles: UserRole[];
  title: string;
  breadcrumb: string;
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const { navigate } = useRouter();

  React.useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { replace: true });
    }
  }, [loading, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas text-sm text-ink-muted">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <PublicLayout>
        <ErrorPage
          code="401"
          title="Unauthorized access"
          message="Please sign in with your CycleGrid account to view this dashboard page."
          actionLabel="Go to Login"
          actionTo="/login"
        />
      </PublicLayout>
    );
  }

  if (!roles.includes(user.role)) {
    return (
      <PublicLayout>
        <ErrorPage
          code="403"
          title="Access denied"
          message={`Your ${formatLabel(user.role)} account does not have permission to access this area.`}
          actionLabel="Return to Dashboard"
          actionTo={getDashboardPathForRole(user.role)}
        />
      </PublicLayout>
    );
  }

  return (
    <DashboardLayout title={title} breadcrumb={breadcrumb}>
      {children}
    </DashboardLayout>
  );
}
