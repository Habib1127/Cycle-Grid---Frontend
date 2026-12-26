'use client';

/**
 * Next.js App Router Navigation Adapter
 * -------------------------------------
 * Provides shared Link, RouterProvider, useRouter, and matchPath helpers
 * used across all public, Customer, Operator, and Admin views.
 */

import React from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter as useNextRouter } from 'next/navigation';

export function RouterProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function useRouter() {
  const pathname = usePathname() || '/';
  const nextRouter = useNextRouter();

  const navigate = React.useCallback(
    (to: string, opts?: { replace?: boolean }) => {
      if (opts?.replace) {
        nextRouter.replace(to);
      } else {
        nextRouter.push(to);
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [nextRouter]
  );

  return { path: pathname, navigate };
}

export function matchPath(pattern: string, currentPath: string): Record<string, string> | null {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = currentPath.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    const p = patternParts[i];
    if (p.startsWith(':')) {
      params[p.slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (p !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

export function Link({
  to,
  children,
  className,
  onClick,
  ...rest
}: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string }) {
  return (
    <NextLink href={to} className={className} onClick={onClick} {...rest}>
      {children}
    </NextLink>
  );
}
