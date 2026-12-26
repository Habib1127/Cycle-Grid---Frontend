'use client';

/**
 * Operator Dashboard Portal
 * -------------------------
 * Overview analytics/charts, assigned request queue, pickup scheduling,
 * actual weight collection recording (with proof photo), server-side fee
 * confirmation, and recyclable vs. non-recyclable processing.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ArrowLeft, CheckCircle2, Search } from 'lucide-react';
import { Link } from '../../lib/router';
import { apiRequest, formatCurrency, formatDate, formatLabel, formatWeight } from '../../lib/api';
import { EmptyState, ImageUploadField, PaginationBar, SkeletonRows, StatusText } from '../../components/UI';
import type {
  CollectionRequest,
  OperatorAnalytics,
  PaginatedResponse,
  RecyclingCenter,
} from '../../types';

const CHART_COLORS = ['#165A3E', '#2F7A5B', '#5A8544', '#235969', '#6B5C3E', '#475569'];
const TIME_SLOTS = ['09:00 AM - 12:00 PM', '12:00 PM - 03:00 PM', '03:00 PM - 06:00 PM'];

export function OperatorOverview() {
  const [data, setData] = useState<OperatorAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<OperatorAnalytics>('/api/operator/analytics')
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 bg-surface border border-border rounded-xl" />
          ))}
        </div>
        <div className="h-72 bg-surface border border-border rounded-xl" />
      </div>
    );
  }

  const kpis = [
    { label: 'Total Assigned', value: String(data.summary.totalAssigned) },
    { label: 'New Assigned', value: String(data.summary.newAssigned) },
    { label: 'Scheduled Pickups', value: String(data.summary.scheduledPickups) },
    { label: 'Collected Requests', value: String(data.summary.collectedRequests) },
    { label: 'Completed Requests', value: String(data.summary.completedRequests) },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-surface border border-border rounded-xl p-5">
            <p className="text-sm font-bold text-ink-muted">{kpi.label}</p>
            <p className="text-3xl font-display font-bold text-ink mt-1.5 tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-surface border border-border rounded-xl p-5">
          <p className="text-sm font-bold text-ink-muted">Total collected waste weight</p>
          <p className="text-2xl font-display font-bold text-ink mt-1 tabular-nums">
            {formatWeight(data.summary.totalCollectedWeightKg)}
          </p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-5">
          <p className="text-sm font-bold text-ink-muted">Total recycled waste logged</p>
          <p className="text-2xl font-display font-bold text-pine mt-1 tabular-nums">
            {formatWeight(data.summary.totalRecycledWeightKg)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-base font-display font-bold text-ink mb-1">Monthly collections (kg)</h2>
          <p className="text-sm text-ink-muted mb-4">Collected weight (last 6 months)</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyCollections} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6E0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#4B5950' }} />
                <YAxis tick={{ fontSize: 12, fill: '#4B5950' }} />
                <Tooltip />
                <Bar dataKey="weightKg" name="Weight (kg)" fill="#165A3E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-base font-display font-bold text-ink mb-1">Waste category distribution</h2>
          <p className="text-sm text-ink-muted mb-4">Weight share by category</p>
          {data.categoryDistribution.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm font-medium text-ink-subtle text-center">
              No collections recorded yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.categoryDistribution}
                    dataKey="weightKg"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ name, value }) => `${name} (${value}kg)`}
                  >
                    {data.categoryDistribution.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-surface border border-border rounded-xl p-5">
          <h2 className="text-base font-display font-bold text-ink mb-1">Assigned request status</h2>
          <p className="text-sm text-ink-muted mb-4">Requests by stage</p>
          {data.statusBreakdown.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm font-medium text-ink-subtle text-center">
              No assigned requests yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.statusBreakdown.map((s) => ({ ...s, label: formatLabel(s.status) }))}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E6E0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#4B5950' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#4B5950' }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Requests" fill="#235969" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function OperatorRequestsPage() {
  const [data, setData] = useState<PaginatedResponse<CollectionRequest> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        pageSize: '8',
        search,
        status,
        sort,
      });
      const res = await apiRequest<PaginatedResponse<CollectionRequest>>(`/api/requests?${qs}`);
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, sort]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search request # or customer..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-surface border border-border rounded-lg focus:border-pine focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-surface border border-border rounded-lg focus:border-pine focus:outline-none"
          >
            <option value="ALL">All assigned statuses</option>
            <option value="APPROVED">Approved (New)</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COLLECTED">Collected</option>
            <option value="AWAITING_PAYMENT">Awaiting Payment</option>
            <option value="PAID">Paid (Ready to recycle)</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-surface border border-border rounded-lg focus:border-pine focus:outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="preferred_asc">Pickup date (Soonest)</option>
            <option value="preferred_desc">Pickup date (Latest)</option>
          </select>
        </div>
      </div>

      {!loading && data && data.items.length === 0 ? (
        <EmptyState
          title="No assigned requests"
          description="Requests assigned to you by Admin will appear here."
        />
      ) : (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/50 text-sm text-ink">
                  <th className="px-4 py-3 font-bold">Request #</th>
                  <th className="px-4 py-3 font-bold">Customer</th>
                  <th className="px-4 py-3 font-bold">Pickup Date</th>
                  <th className="px-4 py-3 font-bold">Categories</th>
                  <th className="px-4 py-3 font-bold text-right">Est. Weight</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <SkeletonRows rows={5} cols={7} />
                ) : (
                  data?.items.map((req) => {
                    const estWeight = req.items.reduce((s, i) => s + i.estimatedWeightKg, 0);
                    return (
                      <tr key={req.id} className="hover:bg-surface-muted/35">
                        <td className="px-4 py-3.5 font-mono text-sm font-bold text-ink">{req.requestNumber}</td>
                        <td className="px-4 py-3.5">
                          <p className="text-sm font-bold text-ink">{req.customerName}</p>
                          <p className="text-xs text-ink-muted truncate max-w-[180px]">{req.pickupAddress}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">
                          {formatDate(req.scheduledDate ?? req.preferredDate)}
                        </td>
                        <td className="px-4 py-3.5 text-sm text-ink-muted max-w-[180px] truncate">
                          {req.items.map((i) => i.categoryName.split(' ')[0]).join(', ')}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-sm font-semibold tabular-nums">
                          {formatWeight(estWeight)}
                        </td>
                        <td className="px-4 py-3.5"><StatusText status={req.requestStatus} /></td>
                        <td className="px-4 py-3.5 text-right">
                          <Link
                            to={`/operator/requests/${req.id}`}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-bold text-pine border border-pine/30 bg-pine-soft rounded-lg hover:bg-pine hover:text-white transition-colors whitespace-nowrap"
                          >
                            Manage
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {data && (
            <div className="px-4 pb-4">
              <PaginationBar page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function OperatorRequestManagePage({ id }: { id: string }) {
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState(TIME_SLOTS[0]);

  const [collectedDate, setCollectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState<string | undefined>();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(`/api/requests/${id}`);
      const r = res.request;
      setRequest(r);
      setScheduledDate(r.scheduledDate ?? r.preferredDate);
      setScheduledTimeSlot(r.scheduledTimeSlot ?? r.preferredTimeSlot ?? TIME_SLOTS[0]);
      setCollectedDate(r.collectedDate ?? new Date().toISOString().slice(0, 10));
      setNotes(r.collectionNotes ?? '');
      setProofImageUrl(r.proofImageUrl);
      const initWeights: Record<string, string> = {};
      for (const item of r.items) {
        initWeights[item.categoryId] = String(item.actualWeightKg ?? item.estimatedWeightKg);
      }
      setWeights(initWeights);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load request.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(`/api/requests/${id}/schedule`, {
        method: 'PATCH',
        body: JSON.stringify({ scheduledDate, scheduledTimeSlot }),
      });
      setRequest(res.request);
      setFeedback('Pickup schedule confirmed. Customer notified.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to confirm schedule.');
    } finally {
      setSaving(false);
    }
  };

  const handleCollect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const payload = {
        collectedDate,
        notes: notes.trim() || undefined,
        proofImageUrl: proofImageUrl ?? null,
        weights: request.items.map((item) => ({
          categoryId: item.categoryId,
          actualWeightKg: Number.parseFloat(weights[item.categoryId] || '0'),
        })),
      };
      const res = await apiRequest<{ request: CollectionRequest }>(`/api/requests/${id}/collect`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setRequest(res.request);
      setFeedback('Actual waste quantities recorded. Now confirm final fee calculation.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save collected weights.');
    } finally {
      setSaving(false);
    }
  };

  const handleFinalizeFee = async () => {
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(`/api/requests/${id}/finalize-fee`, {
        method: 'PATCH',
      });
      setRequest(res.request);
      setFeedback(`Final collection fee calculated on backend (${formatCurrency(res.request.finalFee)}). Customer notified to pay.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to finalize fee.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-96 bg-surface border border-border rounded-xl animate-pulse" />;
  if (!request) {
    return (
      <div className="bg-error-bg border border-error-border rounded-xl p-5 text-sm text-danger-text">
        {error ?? 'Request not found.'}
      </div>
    );
  }

  const canSchedule = ['APPROVED', 'SCHEDULED'].includes(request.requestStatus);
  const canCollect = ['SCHEDULED', 'COLLECTED'].includes(request.requestStatus);
  const canFinalize = request.requestStatus === 'COLLECTED';

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <Link
          to="/operator/requests"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold text-pine border border-pine/30 bg-pine-soft rounded-lg hover:bg-pine hover:text-white transition-colors mb-3"
        >
          <ArrowLeft className="w-4 h-4" /> Assigned Requests
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-display font-bold font-mono text-ink">{request.requestNumber}</h2>
          <StatusText status={request.requestStatus} />
          <span className="text-sm font-semibold text-ink-subtle">· Payment:</span>
          <StatusText status={request.paymentStatus} />
        </div>
      </div>

      {error && <div className="px-4 py-3 rounded-lg bg-error-bg border border-error-border text-sm font-medium text-danger-text">{error}</div>}
      {feedback && <div className="px-4 py-3 rounded-lg bg-pine-soft border border-pine/20 text-sm font-semibold text-pine">{feedback}</div>}

      {/* Step 1: Request Information */}
      <div className="bg-surface border border-border rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
        <div>
          <p className="text-sm font-bold text-ink-muted">Customer</p>
          <p className="font-bold text-ink mt-1">{request.customerName}</p>
          <p className="text-xs font-mono text-ink-muted">{request.customerPhone}</p>
          <p className="text-xs text-ink-muted">{request.customerEmail}</p>
        </div>
        <div>
          <p className="text-sm font-bold text-ink-muted">Pickup address</p>
          <p className="font-bold text-ink mt-1">{request.pickupAddress}</p>
          <p className="text-xs font-medium text-ink-muted">{request.areaName}</p>
          {request.instructions && <p className="text-xs text-ink-muted mt-1">Note: {request.instructions}</p>}
        </div>
        <div>
          <p className="text-sm font-bold text-ink-muted">Preferred window & estimate</p>
          <p className="font-mono text-sm font-semibold text-ink mt-1">{request.preferredDate}</p>
          <p className="text-xs text-ink-muted">{request.preferredTimeSlot}</p>
          <p className="text-sm font-mono font-bold text-pine mt-1.5 tabular-nums">
            Est. {formatCurrency(request.estimatedFee)}
            {typeof request.finalFee === 'number' && ` · Final ${formatCurrency(request.finalFee)}`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Step 2: Confirm Pickup Schedule */}
        <form onSubmit={handleSchedule} className="bg-surface border border-border rounded-xl p-5 space-y-4">
          <h3 className="text-base font-display font-bold text-ink">1. Confirm pickup schedule</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-ink mb-1.5">Confirmed date</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                disabled={!canSchedule}
                required
                className="w-full px-3 py-2 text-sm bg-canvas border border-border rounded-lg font-mono disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-ink mb-1.5">Time slot</label>
              <select
                value={scheduledTimeSlot}
                onChange={(e) => setScheduledTimeSlot(e.target.value)}
                disabled={!canSchedule}
                className="w-full px-3 py-2 text-sm bg-canvas border border-border rounded-lg disabled:opacity-60"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>{slot}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={!canSchedule || saving}
            className="px-5 py-2.5 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover disabled:opacity-45"
          >
            {saving ? 'Saving...' : 'Save Schedule'}
          </button>
        </form>

        {/* Step 4: Final Fee Calculation */}
        <div className="bg-surface border border-border rounded-xl p-5 space-y-4">
          <h3 className="text-base font-display font-bold text-ink">3. Final fee calculation</h3>
          <p className="text-sm text-ink-muted leading-relaxed">
            Calculated on the server: Actual Weight × Saved Rate/kg.
          </p>
          <div className="p-3.5 rounded-lg bg-surface-muted text-sm flex items-center justify-between">
            <span className="font-bold text-ink-muted">Final Invoice</span>
            <span className="font-mono font-bold text-pine text-base tabular-nums">
              {typeof request.finalFee === 'number' ? formatCurrency(request.finalFee) : 'Not calculated yet'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!canFinalize || saving}
              onClick={handleFinalizeFee}
              className="px-5 py-2.5 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover disabled:opacity-45"
            >
              Confirm Final Amount
            </button>
            {request.paymentStatus === 'PAID' && (
              <Link
                to="/operator/recycling"
                className="px-4 py-2.5 text-sm font-bold border border-pine text-pine bg-pine-soft rounded-lg hover:bg-pine hover:text-white transition-colors"
              >
                Open Recycling Queue
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Step 3: Record Waste Collection */}
      <form onSubmit={handleCollect} className="bg-surface border border-border rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-display font-bold text-ink">2. Record actual waste collection</h3>
          <span className="text-xs font-semibold text-ink-subtle">Available once scheduled</span>
        </div>

        <div className="overflow-x-auto border border-border rounded-lg">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/50 text-sm text-ink">
                <th className="px-4 py-2.5 font-bold">Category</th>
                <th className="px-4 py-2.5 font-bold text-right">Locked Rate/kg</th>
                <th className="px-4 py-2.5 font-bold text-right">Est. Weight</th>
                <th className="px-4 py-2.5 font-bold text-right">Actual Weight (kg)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {request.items.map((item) => (
                <tr key={item.categoryId}>
                  <td className="px-4 py-3">
                    <div className="flex items-start gap-3">
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.categoryName}
                          className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                        />
                      )}
                      <div>
                        <p className="font-bold text-ink">{item.categoryName}</p>
                        {item.description && (
                          <p className="text-xs text-ink-muted mt-0.5 max-w-xs">{item.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-sm font-semibold tabular-nums">{formatCurrency(item.unitPrice)}</td>
                  <td className="px-4 py-3 text-right font-mono text-sm tabular-nums">{formatWeight(item.estimatedWeightKg)}</td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      disabled={!canCollect}
                      value={weights[item.categoryId] ?? ''}
                      onChange={(e) => setWeights((prev) => ({ ...prev, [item.categoryId]: e.target.value }))}
                      className="w-28 px-2.5 py-1.5 text-right text-sm font-mono font-bold bg-canvas border border-border rounded-lg tabular-nums disabled:opacity-60"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-ink mb-1.5">Collection date</label>
            <input
              type="date"
              disabled={!canCollect}
              value={collectedDate}
              onChange={(e) => setCollectedDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-canvas border border-border rounded-lg font-mono disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-ink mb-1.5">Collection notes (optional)</label>
            <input
              type="text"
              disabled={!canCollect}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pickup access notes or condition"
              className="w-full px-3 py-2 text-sm bg-canvas border border-border rounded-lg disabled:opacity-60"
            />
          </div>
        </div>

        <ImageUploadField
          label="Collection proof photo (optional)"
          value={proofImageUrl}
          onChange={setProofImageUrl}
        />

        <button
          type="submit"
          disabled={!canCollect || saving}
          className="px-5 py-2.5 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover disabled:opacity-45"
        >
          {saving ? 'Saving collection...' : 'Save Collected Weights'}
        </button>
      </form>
    </div>
  );
}

export function OperatorRecyclingPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [forms, setForms] = useState<
    Record<string, { recyclable: string; nonRecyclable: string; centerId: string; notes: string }>
  >({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [reqRes, ctrRes] = await Promise.all([
        apiRequest<PaginatedResponse<CollectionRequest>>('/api/requests?page=1&pageSize=50'),
        apiRequest<{ centers: RecyclingCenter[] }>('/api/recycling-centers?activeOnly=true'),
      ]);
      const eligible = reqRes.items.filter((r) => r.paymentStatus === 'PAID' && ['PAID', 'COMPLETED'].includes(r.requestStatus));
      setRequests(eligible);
      setCenters(ctrRes.centers);

      const nextForms: Record<string, { recyclable: string; nonRecyclable: string; centerId: string; notes: string }> = {};
      for (const req of eligible) {
        for (const item of req.items) {
          const key = `${req.id}:${item.categoryId}`;
          const actual = item.actualWeightKg ?? 0;
          nextForms[key] = {
            recyclable: String(item.recyclableWeightKg ?? actual),
            nonRecyclable: String(item.nonRecyclableWeightKg ?? 0),
            centerId: item.recyclingCenterId ?? ctrRes.centers[0]?.id ?? '',
            notes: item.processingNotes ?? '',
          };
        }
      }
      setForms(nextForms);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveItem = async (reqId: string, categoryId: string, actualWeightKg: number) => {
    setError(null);
    setFeedback(null);
    const key = `${reqId}:${categoryId}`;
    const entry = forms[key];
    const r = Number.parseFloat(entry.recyclable || '0');
    const nr = Number.parseFloat(entry.nonRecyclable || '0');
    if (Math.abs(r + nr - actualWeightKg) > 0.01) {
      setError(`Recyclable (${r} kg) + Non-recyclable (${nr} kg) must equal actual weight (${actualWeightKg} kg).`);
      return;
    }
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(`/api/requests/${reqId}/recycle`, {
        method: 'PATCH',
        body: JSON.stringify({
          categoryId,
          recyclableWeightKg: r,
          nonRecyclableWeightKg: nr,
          recyclingCenterId: entry.centerId || null,
          processingNotes: entry.notes,
          processingStatus: 'PROCESSED',
        }),
      });
      setRequests((prev) => prev.map((x) => (x.id === reqId ? res.request : x)));
      setFeedback('Recycling quantities saved and marked as Processed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save recycling entry.');
    }
  };

  const completeRequest = async (reqId: string) => {
    setError(null);
    setFeedback(null);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(`/api/requests/${reqId}/complete`, {
        method: 'PATCH',
      });
      setRequests((prev) => prev.map((x) => (x.id === reqId ? res.request : x)));
      setFeedback(`Request ${res.request.requestNumber} marked as Completed.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete request.');
    }
  };

  if (loading) return <div className="h-72 bg-surface border border-border rounded-xl animate-pulse" />;

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <p className="text-sm font-medium text-ink-muted">
          Recyclable + Non-recyclable must equal Actual Weight.
        </p>
      </div>

      {error && <div className="px-4 py-3 rounded-lg bg-error-bg border border-error-border text-sm font-medium text-danger-text">{error}</div>}
      {feedback && <div className="px-4 py-3 rounded-lg bg-pine-soft border border-pine/20 text-sm font-semibold text-pine">{feedback}</div>}

      {requests.length === 0 ? (
        <EmptyState
          title="No paid requests awaiting sorting"
          description="Paid requests appear here for recycling processing."
        />
      ) : (
        <div className="space-y-6">
          {requests.map((req) => {
            const allProcessed = req.items.every((i) => i.processingStatus === 'PROCESSED');
            return (
              <div key={req.id} className="bg-surface border border-border rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-bold text-ink">{req.requestNumber}</span>
                    <span className="text-sm font-semibold text-ink-muted">{req.customerName}</span>
                    <StatusText status={req.requestStatus} />
                  </div>
                  {req.requestStatus !== 'COMPLETED' && (
                    <button
                      type="button"
                      disabled={!allProcessed}
                      onClick={() => completeRequest(req.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-pine rounded-lg hover:bg-pine-hover disabled:opacity-45"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Mark Completed
                    </button>
                  )}
                </div>

                <div className="divide-y divide-border">
                  {req.items.map((item) => {
                    const key = `${req.id}:${item.categoryId}`;
                    const f = forms[key] ?? { recyclable: '0', nonRecyclable: '0', centerId: '', notes: '' };
                    const actual = item.actualWeightKg ?? 0;
                    const disabled = req.requestStatus === 'COMPLETED';
                    return (
                      <div key={key} className="p-5 space-y-3">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
                          <div className="lg:col-span-3">
                            <p className="text-sm font-bold text-ink">{item.categoryName}</p>
                            <p className="text-xs font-mono font-semibold text-ink-muted mt-0.5 tabular-nums">
                              Actual: {formatWeight(actual)}
                            </p>
                            <div className="mt-1">
                              <StatusText status={item.processingStatus} />
                            </div>
                          </div>

                          <div className="lg:col-span-2">
                            <label className="block text-sm font-bold text-ink mb-1">Recyclable (kg)</label>
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              disabled={disabled}
                              value={f.recyclable}
                              onChange={(e) =>
                                setForms((prev) => ({
                                  ...prev,
                                  [key]: { ...prev[key], recyclable: e.target.value },
                                }))
                              }
                              className="w-full px-2.5 py-2 text-sm font-mono font-semibold bg-canvas border border-border rounded-lg tabular-nums disabled:opacity-60"
                            />
                          </div>

                          <div className="lg:col-span-2">
                            <label className="block text-sm font-bold text-ink mb-1">Non-recyclable (kg)</label>
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              disabled={disabled}
                              value={f.nonRecyclable}
                              onChange={(e) =>
                                setForms((prev) => ({
                                  ...prev,
                                  [key]: { ...prev[key], nonRecyclable: e.target.value },
                                }))
                              }
                              className="w-full px-2.5 py-2 text-sm font-mono font-semibold bg-canvas border border-border rounded-lg tabular-nums disabled:opacity-60"
                            />
                          </div>

                          <div className="lg:col-span-3">
                            <label className="block text-sm font-bold text-ink mb-1">Recycling center</label>
                            <select
                              disabled={disabled}
                              value={f.centerId}
                              onChange={(e) =>
                                setForms((prev) => ({
                                  ...prev,
                                  [key]: { ...prev[key], centerId: e.target.value },
                                }))
                              }
                              className="w-full px-2.5 py-2 text-sm bg-canvas border border-border rounded-lg disabled:opacity-60"
                            >
                              {centers.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                              ))}
                            </select>
                          </div>

                          <div className="lg:col-span-2">
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() => saveItem(req.id, item.categoryId, actual)}
                              className="w-full px-3 py-2 text-xs font-bold text-pine border border-pine/40 bg-pine-soft rounded-lg hover:bg-pine hover:text-white transition-colors disabled:opacity-45 whitespace-nowrap"
                            >
                              {item.processingStatus === 'PROCESSED' ? 'Update Entry' : 'Save & Process'}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-ink mb-1">Processing notes (optional)</label>
                          <input
                            type="text"
                            disabled={disabled}
                            value={f.notes}
                            onChange={(e) =>
                              setForms((prev) => ({
                                ...prev,
                                [key]: { ...prev[key], notes: e.target.value },
                              }))
                            }
                            placeholder="Sorting or recovery notes"
                            className="w-full px-3 py-2 text-sm bg-canvas border border-border rounded-lg disabled:opacity-60"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
