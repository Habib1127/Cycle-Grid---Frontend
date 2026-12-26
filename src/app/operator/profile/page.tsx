'use client';

/** Next.js App Router page for route "/operator/profile". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { ProfilePage } from '@/views/customer/CustomerPaymentsProfile';
export default function Page() { return <ProtectedShell roles={['OPERATOR']} title='Operator Profile' breadcrumb='Operator Portal / Profile'><ProfilePage /></ProtectedShell>; }
