'use client';

/**
 * Customer Payment History & Profile Settings
 * -------------------------------------------
 * Displays verified transaction records with detail modals and allows updating
 * personal profile info (name, phone, address, avatar).
 */

import React, { useEffect, useState } from 'react';
import { Link } from '../../lib/router';
import { apiRequest, formatCurrency, formatDateTime } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { EmptyState, ImageUploadField, Modal, StatusText } from '../../components/UI';
import type { PaymentRecord, User } from '../../types';

export function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PaymentRecord | null>(null);

  useEffect(() => {
    apiRequest<{ payments: PaymentRecord[] }>('/api/payments')
      .then((res) => setPayments(res.payments))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-64 bg-surface border border-border rounded-xl animate-pulse" />;
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {payments.length === 0 ? (
        <EmptyState
          title="No payment records yet"
          description="Once an operator weighs your collected waste and you complete an invoice payment, your verified receipts will appear here."
        />
      ) : (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/60 text-sm text-ink">
                  <th className="px-4 py-3 font-bold">Request #</th>
                  <th className="px-4 py-3 font-bold">Transaction ID</th>
                  <th className="px-4 py-3 font-bold">Method</th>
                  <th className="px-4 py-3 font-bold">Date</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Amount</th>
                  <th className="px-4 py-3 font-bold text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-surface-muted/35">
                    <td className="px-4 py-3.5 font-mono text-sm text-ink">{pay.requestNumber}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">{pay.transactionId}</td>
                    <td className="px-4 py-3.5 text-sm text-ink-muted">{pay.method}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">{formatDateTime(pay.verifiedAt ?? pay.createdAt)}</td>
                    <td className="px-4 py-3.5"><StatusText status={pay.status} /></td>
                    <td className="px-4 py-3.5 text-right font-mono text-sm tabular-nums font-semibold text-ink">
                      {formatCurrency(pay.amount)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(pay)}
                        className="px-3 py-1.5 text-xs font-bold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap"
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        title="Payment details"
        description={selected?.transactionId}
        onClose={() => setSelected(null)}
        maxWidth="max-w-md"
      >
        {selected && (
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-subtle">Request number</dt>
              <dd className="font-mono text-ink">{selected.requestNumber}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-subtle">Gateway</dt>
              <dd className="text-ink">{selected.gateway}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-subtle">Payment method</dt>
              <dd className="text-ink">{selected.method}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-subtle">Amount</dt>
              <dd className="font-mono font-semibold text-pine tabular-nums">{formatCurrency(selected.amount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-subtle">Status</dt>
              <dd><StatusText status={selected.status} /></dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-subtle">Date</dt>
              <dd className="font-mono text-xs text-ink">{formatDateTime(selected.verifiedAt ?? selected.createdAt)}</dd>
            </div>
            {selected.failureReason && (
              <div className="pt-2 border-t border-border text-xs text-danger-text">
                {selected.failureReason}
              </div>
            )}
          </dl>
        )}
      </Modal>
    </div>
  );
}

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user?.avatarUrl);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await apiRequest<{ user: User }>('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          avatarUrl: avatarUrl ?? null,
        }),
      });
      setUser(res.user);
      setFeedback({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Unable to save profile.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl bg-surface border border-border rounded-xl p-6 animate-fade-in">
      <h2 className="text-lg font-display font-semibold text-ink">Profile information</h2>
      <p className="text-xs text-ink-muted mt-1">Email address and role cannot be changed directly.</p>

      {feedback && (
        <div
          className={`mt-4 px-3.5 py-2.5 rounded-lg text-xs border ${
            feedback.type === 'success'
              ? 'bg-pine-soft border-pine/20 text-pine'
              : 'bg-error-bg border-error-border text-danger-text'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSave} className="mt-5 space-y-4">
        <ImageUploadField label="Profile photo (optional)" value={avatarUrl} onChange={setAvatarUrl} />
        <div>
          <label className="block text-sm font-bold text-ink mb-1.5">Email address</label>
          <input
            type="email"
            value={user?.email ?? ''}
            disabled
            className="w-full px-3.5 py-2 text-sm bg-surface-muted border border-border rounded-lg text-ink-subtle cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-ink mb-1.5">Full name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-ink mb-1.5">Phone number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 17XX-XXXXXX"
            required
            className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-ink mb-1.5">Default pickup address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="House 12, Road 5, Dhanmondi, Dhaka"
            className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 text-sm font-medium bg-pine text-white rounded-lg hover:bg-pine-hover disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

export function PaymentResultPage() {
  const [status, setStatus] = useState<'verifying' | 'success' | 'cancelled' | 'error'>('verifying');
  const [message, setMessage] = useState('Verifying payment with gateway...');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const resultStatus = params.get('status');
    const sessionId = params.get('session_id');

    if (resultStatus === 'cancelled') {
      setStatus('cancelled');
      apiRequest('/api/payments/cancel', { method: 'POST', body: JSON.stringify({ requestId: params.get('request_id') }) }).catch(() => {});
      setMessage('Payment checkout was cancelled. You can retry payment from your request details.');
      return;
    }
    if (!sessionId) {
      setStatus('error');
      setMessage('Missing payment session identifier.');
      return;
    }

    apiRequest<{ payment: PaymentRecord }>('/api/payments/verify-stripe', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        setStatus('success');
        setMessage(`Payment verified (${res.payment.transactionId}). Recycling processing can now begin.`);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'Unable to verify payment.');
      });
  }, []);

  return (
    <div className="max-w-lg mx-auto bg-surface border border-border rounded-xl p-8 text-center animate-fade-in">
      <p className="text-xs font-medium text-pine mb-2">Payment Status</p>
      <h2 className="text-2xl font-display font-bold text-ink">
        {status === 'verifying'
          ? 'Verifying payment...'
          : status === 'success'
          ? 'Payment confirmed'
          : status === 'cancelled'
          ? 'Payment cancelled'
          : 'Verification failed'}
      </h2>
      <p className="text-sm text-ink-muted mt-2 leading-relaxed">{message}</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          to="/dashboard/payments"
          className="px-5 py-2.5 text-sm font-medium bg-pine text-white rounded-lg hover:bg-pine-hover"
        >
          View Payment History
        </Link>
        <Link
          to="/dashboard/requests"
          className="px-5 py-2.5 text-sm font-medium border border-border text-ink rounded-lg hover:bg-surface-muted"
        >
          My Requests
        </Link>
      </div>
    </div>
  );
}
