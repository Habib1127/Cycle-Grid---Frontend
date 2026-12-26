'use client';

/** Next.js App Router page for route "/admin/areas". */

import { ProtectedShell } from '@/components/ProtectedShell';
import { AdminAreasPage } from '@/views/admin/AdminCatalogPages';
export default function Page() { return <ProtectedShell roles={['ADMIN']} title='Collection Areas & Centers' breadcrumb='Admin Console / Areas'><AdminAreasPage /></ProtectedShell>; }
