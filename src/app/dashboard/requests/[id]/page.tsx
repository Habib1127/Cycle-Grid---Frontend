'use client';

/** Next.js App Router page for route "/dashboard/requests/[id]". */

import { useParams } from 'next/navigation';
import { ProtectedShell } from '@/components/ProtectedShell';
import { CustomerRequestDetail } from '@/views/customer/CustomerRequests';
export default function Page() {
  const params = useParams<{ id: string }>();
  return <ProtectedShell roles={['CUSTOMER']} title='Request Details' breadcrumb='Customer Portal / Requests'><CustomerRequestDetail id={String(params.id)} /></ProtectedShell>;
}
