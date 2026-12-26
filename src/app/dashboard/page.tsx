'use client';

/** Next.js App Router page for route "/dashboard". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { CustomerOverview } from '@/views/customer/CustomerOverview';
export default function Page() { return <ProtectedShell roles={['CUSTOMER']} title='Overview' breadcrumb='Customer Portal'><CustomerOverview /></ProtectedShell>; }
