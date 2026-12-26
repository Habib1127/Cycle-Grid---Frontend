'use client';

/** Next.js App Router page for route "/". */

import { PublicLayout } from '@/components/Layout';
import { HomePage } from '@/views/HomePage';
export default function Page() { return <PublicLayout><HomePage /></PublicLayout>; }
