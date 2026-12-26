'use client';

/** Global Next.js 404 Not Found page. */

import { PublicLayout } from '@/components/Layout';
import { ErrorPage } from '@/views/PublicPages';

export default function NotFound() {
  return (
    <PublicLayout>
      <ErrorPage
        code="404"
        title="Page not found"
        message="The page you requested does not exist or may have been moved."
      />
    </PublicLayout>
  );
}
