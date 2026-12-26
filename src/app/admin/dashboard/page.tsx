'use client';

/** Next.js App Router page for route "/admin/dashboard". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { AdminOverview } from '@/views/admin/AdminOverview';
export default function Page() { return <ProtectedShell roles={['ADMIN']} title='Platform Overview' breadcrumb='Admin Console'><AdminOverview /></ProtectedShell>; }
