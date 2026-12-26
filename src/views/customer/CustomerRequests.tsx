'use client';

/**
 * Customer Requests List & Details
 * --------------------------------
 * Supports searching, filtering, sorting, pagination, status timelines,
 * cancellation (before collection), and initiating/retrying verified payments.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CreditCard, Search, ShieldCheck } from 'lucide-react';
import { Link } from '../../lib/router';
import { apiRequest, formatCurrency, formatDate, formatDateTime, formatLabel, formatWeight } from '../../lib/api';
import { ConfirmDialog, EmptyState, Modal, PaginationBar, SkeletonRows, StatusText } from '../../components/UI';
import type { CollectionRequest, PaginatedResponse, PaymentRecord } from '../../types';

const STATUS_FILTER_OPTIONS = [
  'ALL',
  'REQUESTED',
  'APPROVED',
  'SCHEDULED',
  'COLLECTED',
  'AWAITING_PAYMENT',
  'PAID',
  'COMPLETED',
  'REJECTED',
  'CANCELLED',
];

export function CustomerRequestsPage() {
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
            placeholder="Search by request number..."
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
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'ALL' ? 'All statuses' : formatLabel(opt)}
              </option>
            ))}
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
            <option value="fee_desc">Highest fee</option>
            <option value="fee_asc">Lowest fee</option>
          </select>
        </div>
      </div>

      {!loading && data && data.items.length === 0 ? (
        <EmptyState
          title="No matching collection requests"
          description="Try clearing your filters or create a new waste pickup request."
          action={
            <Link
              to="/dashboard/request-pickup"
              className="inline-flex px-4 py-2 text-sm font-medium text-white bg-pine rounded-lg hover:bg-pine-hover"
            >
              Request Pickup
            </Link>
          }
        />
      ) : (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-sm text-ink">
                  <th className="px-4 py-3 font-bold">Request #</th>
                  <th className="px-4 py-3 font-bold">Categories</th>
                  <th className="px-4 py-3 font-bold">Preferred Date</th>
                  <th className="px-4 py-3 font-bold">Request Status</th>
                  <th className="px-4 py-3 font-bold">Payment</th>
                  <th className="px-4 py-3 font-bold text-right">Fee</th>
                  <th className="px-4 py-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <SkeletonRows rows={5} cols={7} />
                ) : (
                  data?.items.map((req) => (
                    <tr key={req.id} className="hover:bg-surface-muted/35 transition-colors">
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs font-medium text-ink">{req.requestNumber}</span>
                        <p className="text-xs text-ink-subtle mt-0.5">{req.areaName}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-muted max-w-[200px] truncate">
                        {req.items.map((i) => i.categoryName.split(' ')[0]).join(', ')}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink-muted tabular-nums">
                        {formatDate(req.scheduledDate ?? req.preferredDate)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusText status={req.requestStatus} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusText status={req.paymentStatus} />
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-ink">
                        {formatCurrency(req.finalFee ?? req.estimatedFee)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          to={`/dashboard/requests/${req.id}`}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-bold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap"
                        >
                          View details
                        </Link>
                      </td>
                    </tr>
                  ))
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

export function CustomerRequestDetail({ id }: { id: string }) {
  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Payment modal state
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payMethod, setPayMethod] = useState('Card');
  const [session, setSession] = useState<{
    sessionId: string;
    transactionId: string;
    amount: number;
    gateway: string;
    verificationSignature: string;
  } | null>(null);
  const [payLoading, setPayLoading] = useState(false);
  const [payFeedback, setPayFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ request: CollectionRequest; payments: PaymentRecord[] }>(`/api/requests/${id}`);
      setRequest(res.request);
      setPayments(res.payments);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load request details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>(`/api/requests/${id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Cancelled by customer prior to collection.' }),
      });
      setRequest(res.request);
      setCancelOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not cancel request.');
    } finally {
      setCancelling(false);
    }
  };

  const openPaymentCheckout = async () => {
    setPayFeedback(null);
    setPayModalOpen(true);
    setPayLoading(true);
    try {
      const res = await apiRequest<{
        session: {
          sessionId: string;
          transactionId: string;
          amount: number;
          gateway: string;
          checkoutUrl?: string;
          verificationSignature: string;
        };
      }>('/api/payments/create-session', {
        method: 'POST',
        body: JSON.stringify({ requestId: id, method: payMethod }),
      });
      if (res.session.checkoutUrl) {
        window.location.assign(res.session.checkoutUrl);
        return;
      }
      setSession(res.session);
    } catch (err) {
      setPayFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Failed to create payment session.' });
    } finally {
      setPayLoading(false);
    }
  };

  const verifyPaymentOutcome = async (outcome: 'SUCCEEDED' | 'FAILED' | 'CANCELLED') => {
    if (!session) return;
    setPayLoading(true);
    setPayFeedback(null);
    try {
      const res = await apiRequest<{ payment: PaymentRecord; request: CollectionRequest; message?: string }>(
        '/api/payments/verify',
        {
          method: 'POST',
          body: JSON.stringify({
            sessionId: session.sessionId,
            transactionId: session.transactionId,
            verificationSignature: session.verificationSignature,
            outcome,
          }),
        }
      );
      setRequest(res.request);
      setSession(null);
      if (outcome === 'SUCCEEDED') {
        setPayFeedback({
          type: 'success',
          text: `Payment verified (${res.payment.transactionId}). Recycling processing can now begin.`,
        });
      } else {
        setPayFeedback({
          type: 'error',
          text: res.message ?? 'Payment was not completed. You can retry checkout anytime.',
        });
      }
      await load();
    } catch (err) {
      setPayFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Payment verification failed.' });
    } finally {
      setPayLoading(false);
    }
  };

  if (loading) {
    return <div className="h-96 bg-surface border border-border rounded-xl animate-pulse" />;
  }

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Link to="/dashboard/requests" className="inline-flex items-center gap-1.5 text-sm text-pine hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to requests
        </Link>
        <div className="bg-error-bg border border-error-border rounded-xl p-5 text-sm text-danger-text">
          {error ?? 'Request not found.'}
        </div>
      </div>
    );
  }

  const canCancel = ['REQUESTED', 'APPROVED', 'SCHEDULED'].includes(request.requestStatus);
  const canPay = request.requestStatus === 'AWAITING_PAYMENT' && request.paymentStatus !== 'PAID';

  const totalEstWeight = request.items.reduce((s, i) => s + i.estimatedWeightKg, 0);
  const totalActualWeight = request.items.reduce((s, i) => s + (i.actualWeightKg ?? 0), 0);
  const totalRecycled = request.items.reduce((s, i) => s + (i.recyclableWeightKg ?? 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/dashboard/requests"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> My Collection Requests
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-display font-bold text-ink font-mono">{request.requestNumber}</h2>
            <StatusText status={request.requestStatus} />
            <span className="text-ink-subtle text-xs">· Payment:</span>
            <StatusText status={request.paymentStatus} />
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          {canPay && (
            <button
              type="button"
              onClick={openPaymentCheckout}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-pine rounded-lg hover:bg-pine-hover"
            >
              <CreditCard className="w-4 h-4" />
              Pay Now ({formatCurrency(request.finalFee)})
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="px-4 py-2 text-sm font-medium text-danger-text border border-border rounded-lg hover:bg-error-bg"
            >
              Cancel Request
            </button>
          )}
        </div>
      </div>

      {request.rejectionReason && (
        <div className="bg-error-bg border border-error-border rounded-xl p-4 text-sm text-danger-text">
          <strong className="font-semibold">Rejection reason:</strong> {request.rejectionReason}
        </div>
      )}

      {/* Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-xs text-ink-subtle">Estimated weight</p>
          <p className="text-lg font-mono font-semibold text-ink mt-1 tabular-nums">{formatWeight(totalEstWeight)}</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-xs text-ink-subtle">Actual collected weight</p>
          <p className="text-lg font-mono font-semibold text-ink mt-1 tabular-nums">
            {totalActualWeight > 0 ? formatWeight(totalActualWeight) : 'Pending'}
          </p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-xs text-ink-subtle">Estimated / Final fee</p>
          <p className="text-lg font-mono font-semibold text-pine mt-1 tabular-nums">
            {formatCurrency(request.estimatedFee)}
            {typeof request.finalFee === 'number' && ` → ${formatCurrency(request.finalFee)}`}
          </p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-4">
          <p className="text-xs text-ink-subtle">Recycled weight</p>
          <p className="text-lg font-mono font-semibold text-pine mt-1 tabular-nums">
            {totalRecycled > 0 ? formatWeight(totalRecycled) : 'Pending'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* Waste items table */}
          <div className="bg-surface border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <h3 className="text-base font-display font-semibold text-ink">Waste categories & recycling summary</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60 text-sm text-ink">
                    <th className="px-4 py-3 font-bold">Category</th>
                    <th className="px-4 py-3 font-bold text-right">Rate/kg</th>
                    <th className="px-4 py-3 font-bold text-right">Est.</th>
                    <th className="px-4 py-3 font-bold text-right">Actual</th>
                    <th className="px-4 py-3 font-bold text-right">Recycled</th>
                    <th className="px-4 py-3 font-bold">Processing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {request.items.map((item) => (
                    <tr key={item.categoryId}>
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-2.5">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt={item.categoryName}
                              className="w-10 h-10 rounded-md object-cover border border-border shrink-0"
                            />
                          )}
                          <div>
                            <p className="font-medium text-ink">{item.categoryName}</p>
                            {item.description && (
                              <p className="text-xs text-ink-muted mt-0.5">{item.description}</p>
                            )}
                            {item.recyclingCenterName && (
                              <p className="text-xs text-ink-subtle mt-0.5">{item.recyclingCenterName}</p>
                            )}
                            {item.processingNotes && (
                              <p className="text-xs text-pine mt-0.5">Note: {item.processingNotes}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">{formatWeight(item.estimatedWeightKg)}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                        {typeof item.actualWeightKg === 'number' ? formatWeight(item.actualWeightKg) : '—'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-pine">
                        {typeof item.recyclableWeightKg === 'number' ? formatWeight(item.recyclableWeightKg) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusText status={item.processingStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pickup & operator details */}
          <div className="bg-surface border border-border rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div>
              <p className="text-xs text-ink-subtle">Pickup location</p>
              <p className="font-medium text-ink mt-1">{request.pickupAddress}</p>
              <p className="text-xs text-ink-muted">{request.areaName}</p>
              {request.instructions && <p className="text-xs text-ink-muted mt-2">Note: {request.instructions}</p>}
            </div>
            <div>
              <p className="text-xs text-ink-subtle">Assigned operator</p>
              <p className="font-medium text-ink mt-1">{request.operatorName ?? 'Not yet assigned'}</p>
              {request.operatorPhone && <p className="text-xs font-mono text-ink-muted">{request.operatorPhone}</p>}
              {request.scheduledDate && (
                <p className="text-xs text-ink-muted mt-2">
                  Scheduled: <span className="font-mono">{request.scheduledDate}</span> ({request.scheduledTimeSlot})
                </p>
              )}
            </div>
            {request.collectionNotes && (
              <div className="sm:col-span-2 pt-3 border-t border-border">
                <p className="text-xs text-ink-subtle">Operator collection notes</p>
                <p className="text-sm text-ink mt-1">{request.collectionNotes}</p>
              </div>
            )}
            {request.proofImageUrl && (
              <div className="sm:col-span-2 pt-3 border-t border-border">
                <p className="text-xs text-ink-subtle mb-2">Collection proof photo</p>
                <img src={request.proofImageUrl} alt="Collection proof" className="max-h-56 rounded-lg border border-border object-cover" />
              </div>
            )}
          </div>

          {payments.length > 0 && (
            <div className="bg-surface border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="text-base font-display font-semibold text-ink">Transaction attempts</h3>
              </div>
              <div className="divide-y divide-border text-sm">
                {payments.map((p) => (
                  <div key={p.id} className="px-5 py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs font-medium text-ink">{p.transactionId}</p>
                      <p className="text-xs text-ink-subtle">{formatDateTime(p.createdAt)} · {p.gateway}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <StatusText status={p.status} />
                      <span className="font-mono text-xs tabular-nums font-semibold">{formatCurrency(p.amount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Status timeline */}
        <div className="lg:col-span-4 bg-surface border border-border rounded-xl p-5 h-fit">
          <h3 className="text-base font-display font-semibold text-ink mb-4">Status timeline</h3>
          <ol className="space-y-4">
            {request.timeline.map((evt, idx) => (
              <li key={idx} className="pb-4 border-b border-border last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <StatusText status={evt.status} />
                  <span className="text-xs font-mono text-ink-subtle">{formatDateTime(evt.timestamp)}</span>
                </div>
                <p className="text-xs text-ink-muted mt-1">{evt.note}</p>
                <p className="text-xs text-ink-subtle mt-0.5">By {evt.actorName}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel pickup request?"
        message="This will cancel your scheduled pickup request before collection starts. You can submit a new request anytime."
        confirmLabel="Cancel Request"
        destructive
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelOpen(false)}
      />

      {/* Server-verified Payment Checkout Modal */}
      <Modal
        open={payModalOpen}
        title="Complete collection payment"
        description={request.requestNumber}
        onClose={() => {
          setPayModalOpen(false);
          setSession(null);
        }}
      >
        <div className="space-y-4">
          <div className="p-4 bg-surface-muted rounded-lg flex items-center justify-between">
            <div>
              <p className="text-xs text-ink-subtle">Verified final invoice</p>
              <p className="text-xs text-ink-muted mt-0.5">Calculated from actual collected weights</p>
            </div>
            <span className="text-2xl font-display font-bold text-pine tabular-nums">
              {formatCurrency(request.finalFee)}
            </span>
          </div>

          {payFeedback && (
            <div
              className={`px-3.5 py-2.5 rounded-lg text-xs border ${
                payFeedback.type === 'success'
                  ? 'bg-pine-soft border-pine/20 text-pine'
                  : 'bg-error-bg border-error-border text-danger-text'
              }`}
            >
              {payFeedback.text}
            </div>
          )}

          {session ? (
            <div className="space-y-4">
              <div className="text-xs space-y-1.5 border border-border rounded-lg p-3.5">
                <div className="flex justify-between">
                  <span className="text-ink-subtle">Gateway</span>
                  <span className="font-medium text-ink">{session.gateway}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-subtle">Transaction ID</span>
                  <span className="font-mono text-ink">{session.transactionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-subtle">Method</span>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="text-xs bg-transparent font-medium text-ink"
                  >
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>

              <div className="flex items-start gap-2 text-xs text-ink-subtle">
                <ShieldCheck className="w-4 h-4 text-pine shrink-0 mt-0.5" />
                <span>
                  Server-verified checkout using HMAC signature checks.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  disabled={payLoading}
                  onClick={() => verifyPaymentOutcome('SUCCEEDED')}
                  className="py-2.5 text-xs font-semibold text-white bg-pine rounded-lg hover:bg-pine-hover disabled:opacity-60"
                >
                  {payLoading ? 'Verifying...' : 'Confirm Payment'}
                </button>
                <button
                  type="button"
                  disabled={payLoading}
                  onClick={() => verifyPaymentOutcome('FAILED')}
                  className="py-2.5 text-xs font-medium text-danger-text border border-border rounded-lg hover:bg-error-bg disabled:opacity-60"
                >
                  Simulate Decline
                </button>
                <button
                  type="button"
                  disabled={payLoading}
                  onClick={() => verifyPaymentOutcome('CANCELLED')}
                  className="py-2.5 text-xs font-medium text-ink border border-border rounded-lg hover:bg-surface-muted disabled:opacity-60"
                >
                  Cancel Checkout
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-end gap-3 pt-2">
              {canPay && (
                <button
                  type="button"
                  disabled={payLoading}
                  onClick={openPaymentCheckout}
                  className="px-4 py-2 text-sm font-medium bg-pine text-white rounded-lg hover:bg-pine-hover disabled:opacity-60"
                >
                  {payLoading ? 'Starting session...' : 'Retry Checkout'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="px-4 py-2 text-sm border border-border rounded-lg text-ink hover:bg-surface-muted"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
