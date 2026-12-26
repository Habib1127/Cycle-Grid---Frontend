'use client';

/**
 * Customer Dashboard Overview
 * ---------------------------
 * Displays customer KPI summary cards, request status breakdown,
 * and recent collection requests with quick navigation links.
 */

import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ArrowRight, PlusCircle } from 'lucide-react';
import { Link } from '../../lib/router';
import { apiRequest, formatCurrency, formatDate, formatWeight } from '../../lib/api';
import { EmptyState, StatusText } from '../../components/UI';
import type { CustomerAnalytics } from '../../types';

export function CustomerOverview() {
  const [data, setData] = useState<CustomerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<CustomerAnalytics>('/api/customer/analytics')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 bg-surface border border-border rounded-xl" />
          ))}
        </div>
        <div className="h-64 bg-surface border border-border rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-error-bg border border-error-border rounded-xl p-5 text-sm text-danger-text">
        {error ?? 'Failed to load dashboard data.'}
      </div>
    );
  }

  const kpis = [
    { label: 'Total Requests', value: String(data.summary.totalRequests) },
    { label: 'Pending Requests', value: String(data.summary.pendingRequests) },
    { label: 'Scheduled Pickups', value: String(data.summary.scheduledPickups) },
    { label: 'Completed Collections', value: String(data.summary.completedCollections) },
    { label: 'Total Waste Collected', value: formatWeight(data.summary.totalWasteCollectedKg) },
    { label: 'Total Amount Paid', value: formatCurrency(data.summary.totalAmountPaid) },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-ink-muted">Track your pickups, invoices, and recycling progress.</p>
        </div>
        <Link
          to="/dashboard/request-pickup"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-pine rounded-lg hover:bg-pine-hover transition-colors whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Request Waste Pickup
        </Link>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-surface border border-border rounded-xl p-5">
            <p className="text-sm font-bold text-ink-muted">{kpi.label}</p>
            <p className="text-3xl font-display font-bold text-ink mt-1.5 tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent requests table */}
        <div className="lg:col-span-7 bg-surface border border-border rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-2">
            <h2 className="text-base font-display font-bold text-ink">Recent collection requests</h2>
            <Link
              to="/dashboard/requests"
              className="px-3.5 py-1.5 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {data.recentRequests.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No pickup requests yet"
                description="Submit your first pickup request to track schedules and recycling."
                action={
                  <Link
                    to="/dashboard/request-pickup"
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover"
                  >
                    Request First Pickup
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-sm text-ink bg-surface-muted/60">
                    <th className="px-4 py-3 font-bold">Request #</th>
                    <th className="px-4 py-3 font-bold">Area</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold text-right">Fee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.recentRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-surface-muted/40 transition-colors">
                      <td className="px-4 py-3.5">
                        <Link to={`/dashboard/requests/${req.id}`} className="font-mono text-sm font-medium text-pine hover:underline">
                          {req.requestNumber}
                        </Link>
                        <p className="text-xs text-ink-subtle mt-0.5">{formatDate(req.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-ink-muted">{req.areaName}</td>
                      <td className="px-4 py-3.5">
                        <StatusText status={req.requestStatus} />
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-sm tabular-nums text-ink font-medium">
                        {formatCurrency(req.finalFee ?? req.estimatedFee)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Status overview chart */}
        <div className="lg:col-span-5 bg-surface border border-border rounded-xl p-5 flex flex-col">
          <h2 className="text-base font-display font-bold text-ink mb-1">Request status overview</h2>
          <p className="text-sm text-ink-muted mb-4">Your submitted pickups by status</p>
          {data.statusOverview.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-ink-subtle py-12">
              Status breakdown will appear after your first request.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusOverview} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E6E0" vertical={false} />
                  <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#4B5950' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4B5950' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#165A3E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
