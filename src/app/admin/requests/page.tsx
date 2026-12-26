'use client';

/** Next.js App Router page for route "/admin/requests". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { AdminRequestsPage } from '@/views/admin/AdminRequestsOperators';
export default function Page() { return <ProtectedShell roles={['ADMIN']} title='Manage Collection Requests' breadcrumb='Admin Console / Requests'><AdminRequestsPage /></ProtectedShell>; }
