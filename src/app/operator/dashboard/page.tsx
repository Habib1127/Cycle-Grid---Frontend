'use client';

/** Next.js App Router page for route "/operator/dashboard". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { OperatorOverview } from '@/views/operator/OperatorPages';
export default function Page() { return <ProtectedShell roles={['OPERATOR']} title='Overview' breadcrumb='Operator Portal'><OperatorOverview /></ProtectedShell>; }
