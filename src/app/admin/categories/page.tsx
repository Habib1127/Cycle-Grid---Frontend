'use client';

/** Next.js App Router page for route "/admin/categories". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { AdminCategoriesPage } from '@/views/admin/AdminCatalogPages';
export default function Page() { return <ProtectedShell roles={['ADMIN']} title='Manage Waste Categories' breadcrumb='Admin Console / Categories'><AdminCategoriesPage /></ProtectedShell>; }
