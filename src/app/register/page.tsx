'use client';

/** Next.js App Router page for route "/register". */

import { PublicLayout } from '@/components/Layout';
import { RegisterPage } from '@/views/AuthPages';
export default function Page() { return <PublicLayout><RegisterPage /></PublicLayout>; }
