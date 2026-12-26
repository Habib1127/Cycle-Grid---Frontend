'use client';

/**
 * Admin Analytics Dashboard
 * -------------------------
 * Displays 9 KPI cards, monthly request/revenue charts, category & recovery
 * splits, request status breakdown, area stats, and recycling center performance.
 */

import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { apiRequest, formatCurrency, formatWeight } from '../../lib/api';
import type { AdminAnalytics } from '../../types';

const SPLIT_COLORS = ['#165A3E', '#B45309'];
const STATUS_COLORS = ['#165A3E', '#1D4ED8', '#B45309', '#6B5C3E', '#A61B1B', '#475569'];

export function AdminOverview() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<AdminAnalytics>('/api/admin/analytics')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="h-24 bg-surface border border-border rounded-xl" />
          ))}
        </div>
        <div className="h-72 bg-surface border border-border rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-error-bg border border-error-border rounded-xl p-5 text-sm text-danger-text">
        {error ?? 'Failed to load admin analytics.'}
      </div>
    );
  }

  const kpis = [
    { label: 'Total Customers', value: String(data.summary.totalCustomers) },
    { label: 'Active Operators', value: String(data.summary.totalOperators) },
    { label: 'Collection Requests', value: String(data.summary.totalRequests) },
    { label: 'Pending Requests', value: String(data.summary.pendingRequests) },
    { label: 'Scheduled Pickups', value: String(data.summary.scheduledPickups) },
    { label: 'Completed Requests', value: String(data.summary.completedRequests) },
    { label: 'Total Waste Collected', value: formatWeight(data.summary.totalWasteCollectedKg) },
    { label: 'Total Recycled Waste', value: formatWeight(data.summary.totalRecycledWasteKg) },
    { label: 'Total Revenue', value: formatCurrency(data.summary.totalRevenue) },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 9 Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-surface border border-border rounded-xl p-5">
            <p className="text-sm font-bold text-ink-muted">{kpi.label}</p>
            <p className="text-2xl font-display font-bold text-ink mt-1.5 tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1: Monthly Requests & Monthly Revenue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-base font-display font-bold text-ink mb-1">Monthly collection requests</h2>
          <p className="text-sm text-ink-muted mb-4">Volume and weight (last 6 months)</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyRequests} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6E0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#4B5950' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#4B5950' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="requests" name="Requests" fill="#165A3E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collectedKg" name="Collected (kg)" fill="#5A8544" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-base font-display font-bold text-ink mb-1">Monthly revenue</h2>
          <p className="text-sm text-ink-muted mb-4">Verified paid collection revenue</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthlyRevenue} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6E0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#4B5950' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4B5950' }} />
                <Tooltip formatter={(val) => formatCurrency(Number(val))} />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#165A3E" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Category Distribution, Recycled vs Non-Recycled, Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-base font-display font-bold text-ink mb-1">Waste category distribution</h2>
          <p className="text-sm text-ink-muted mb-4">Collected vs. recycled kg</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryDistribution} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6E0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#4B5950' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4B5950' }} />
                <Tooltip />
                <Bar dataKey="weightKg" name="Collected (kg)" fill="#235969" radius={[3, 3, 0, 0]} />
                <Bar dataKey="recyclableKg" name="Recycled (kg)" fill="#165A3E" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-base font-display font-bold text-ink mb-1">Recycled vs non-recycled</h2>
          <p className="text-sm text-ink-muted mb-4">Material recovery split</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.recycledSplit}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  label={({ name, value }) => `${name}: ${value}kg`}
                >
                  {data.recycledSplit.map((_, idx) => (
                    <Cell key={idx} fill={SPLIT_COLORS[idx % SPLIT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-base font-display font-bold text-ink mb-1">Request status distribution</h2>
          <p className="text-sm text-ink-muted mb-4">Breakdown across all requests</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.statusDistribution} layout="vertical" margin={{ top: 4, right: 16, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6E0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#4B5950' }} />
                <YAxis type="category" dataKey="status" tick={{ fontSize: 12, fill: '#4B5950' }} width={86} />
                <Tooltip />
                <Bar dataKey="count" name="Requests" radius={[0, 4, 4, 0]}>
                  {data.statusDistribution.map((_, idx) => (
                    <Cell key={idx} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tables Row: Area-wise Stats & Recycling Center Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-base font-display font-bold text-ink">Area-wise collection statistics</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/50 text-sm text-ink">
                  <th className="px-4 py-2.5 font-bold">Service Area</th>
                  <th className="px-4 py-2.5 font-bold text-right">Requests</th>
                  <th className="px-4 py-2.5 font-bold text-right">Weight</th>
                  <th className="px-4 py-2.5 font-bold text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.areaStats.map((row) => (
                  <tr key={row.area}>
                    <td className="px-4 py-3 text-sm font-bold text-ink">{row.area}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums">{row.requests}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums">{formatWeight(row.weightKg)}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums text-pine font-bold">
                      {formatCurrency(row.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="text-base font-display font-bold text-ink">Recycling center performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/50 text-sm text-ink">
                  <th className="px-4 py-2.5 font-bold">Facility</th>
                  <th className="px-4 py-2.5 font-bold text-right">Processed</th>
                  <th className="px-4 py-2.5 font-bold text-right">Recycled</th>
                  <th className="px-4 py-2.5 font-bold text-right">Recovery Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.centerPerformance.map((ctr) => (
                  <tr key={ctr.center}>
                    <td className="px-4 py-3">
                      <p className="text-sm font-bold text-ink">{ctr.center}</p>
                      <p className="text-xs text-ink-muted">{ctr.city}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums">{formatWeight(ctr.processedKg)}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums">{formatWeight(ctr.recyclableKg)}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm tabular-nums font-bold text-pine">
                      {ctr.rate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
