'use client';

/** Next.js App Router page for route "/services". */

import { PublicLayout } from '@/components/Layout';
import { ServicesPage } from '@/views/PublicPages';
export default function Page() { return <PublicLayout><ServicesPage /></PublicLayout>; }
