'use client';

/** Next.js App Router page for route "/waste-categories". */

import { PublicLayout } from '@/components/Layout';
import { CategoriesPage } from '@/views/PublicPages';
export default function Page() { return <PublicLayout><CategoriesPage /></PublicLayout>; }
