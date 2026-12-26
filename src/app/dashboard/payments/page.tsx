'use client';

/** Next.js App Router page for route "/dashboard/payments". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { CustomerPaymentsPage } from '@/views/customer/CustomerPaymentsProfile';
export default function Page() { return <ProtectedShell roles={['CUSTOMER']} title='Payment History' breadcrumb='Customer Portal / Payments'><CustomerPaymentsPage /></ProtectedShell>; }
