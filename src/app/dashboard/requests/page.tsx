'use client';

/** Next.js App Router page for route "/dashboard/requests". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { CustomerRequestsPage } from '@/views/customer/CustomerRequests';
export default function Page() { return <ProtectedShell roles={['CUSTOMER']} title='My Collection Requests' breadcrumb='Customer Portal / Requests'><CustomerRequestsPage /></ProtectedShell>; }
