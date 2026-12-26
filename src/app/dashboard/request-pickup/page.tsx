'use client';

/** Next.js App Router page for route "/dashboard/request-pickup". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { RequestPickupPage } from '@/views/customer/RequestPickupPage';
export default function Page() { return <ProtectedShell roles={['CUSTOMER']} title='Request Waste Collection' breadcrumb='Customer Portal / Request Pickup'><RequestPickupPage /></ProtectedShell>; }
