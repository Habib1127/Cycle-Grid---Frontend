'use client';

/** Global Next.js error boundary page displaying the 500 fallback UI. */

import { PublicLayout } from '@/components/Layout';
import { ErrorPage } from '@/views/PublicPages';

export default function GlobalError() {
  return (
    <PublicLayout>
      <ErrorPage
        code="500"
        title="Something went wrong"
        message="An unexpected interface error occurred. Return home and try again."
      />
    </PublicLayout>
  );
}
