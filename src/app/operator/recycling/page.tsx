'use client';

/** Next.js App Router page for route "/operator/recycling". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { OperatorRecyclingPage } from '@/views/operator/OperatorPages';
export default function Page() { return <ProtectedShell roles={['OPERATOR']} title='Waste Sorting & Recycling' breadcrumb='Operator Portal / Recycling'><OperatorRecyclingPage /></ProtectedShell>; }
