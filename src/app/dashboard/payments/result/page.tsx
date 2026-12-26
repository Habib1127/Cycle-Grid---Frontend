'use client';

/** Next.js App Router page for route "/dashboard/payments/result". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { PaymentResultPage } from '@/views/customer/CustomerPaymentsProfile';
export default function Page() { return <ProtectedShell roles={['CUSTOMER']} title='Payment Result' breadcrumb='Customer Portal / Payments'><PaymentResultPage /></ProtectedShell>; }
