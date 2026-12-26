'use client';

/** Next.js App Router page for route "/operator/requests". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { OperatorRequestsPage } from '@/views/operator/OperatorPages';
export default function Page() { return <ProtectedShell roles={['OPERATOR']} title='My Assigned Requests' breadcrumb='Operator Portal / Requests'><OperatorRequestsPage /></ProtectedShell>; }
