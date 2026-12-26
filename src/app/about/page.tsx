'use client';

/** Next.js App Router page for route "/about". */

import { PublicLayout } from '@/components/Layout';
import { AboutPage } from '@/views/PublicPages';
export default function Page() { return <PublicLayout><AboutPage /></PublicLayout>; }
