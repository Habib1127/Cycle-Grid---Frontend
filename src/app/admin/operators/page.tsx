'use client';

/** Next.js App Router page for route "/admin/operators". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { AdminOperatorsPage } from '@/views/admin/AdminRequestsOperators';
export default function Page() { return <ProtectedShell roles={['ADMIN']} title='Manage Operators' breadcrumb='Admin Console / Operators'><AdminOperatorsPage /></ProtectedShell>; }
