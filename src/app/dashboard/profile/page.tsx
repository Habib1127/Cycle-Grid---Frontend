'use client';

/** Next.js App Router page for route "/dashboard/profile". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { ProfilePage } from '@/views/customer/CustomerPaymentsProfile';
export default function Page() { return <ProtectedShell roles={['CUSTOMER']} title='Customer Profile' breadcrumb='Customer Portal / Profile'><ProfilePage /></ProtectedShell>; }
