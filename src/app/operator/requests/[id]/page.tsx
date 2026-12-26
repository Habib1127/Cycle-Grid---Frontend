'use client';

/** Next.js App Router page for route "/operator/requests/[id]". */

import { useParams } from 'next/navigation';
import { ProtectedShell } from '@/components/ProtectedShell';
import { OperatorRequestManagePage } from '@/views/operator/OperatorPages';
export default function Page() {
  const params = useParams<{ id: string }>();
  return <ProtectedShell roles={['OPERATOR']} title='Manage Collection' breadcrumb='Operator Portal / Requests'><OperatorRequestManagePage id={String(params.id)} /></ProtectedShell>;
}
