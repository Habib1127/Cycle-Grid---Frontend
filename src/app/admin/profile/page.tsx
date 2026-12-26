'use client';

/** Next.js App Router page for route "/admin/profile". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { ProfilePage } from '@/views/customer/CustomerPaymentsProfile';
export default function Page() { return <ProtectedShell roles={['ADMIN']} title='Admin Profile' breadcrumb='Admin Console / Profile'><ProfilePage /></ProtectedShell>; }
