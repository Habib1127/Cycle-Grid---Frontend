'use client';

/**
 * Admin Operators & Collection Requests Management
 * ------------------------------------------------
 * Manage Operator accounts (create/edit with password eye toggle, view stats,
 * activate/deactivate, delete) and review, approve, assign, reassign, reject,
 * cancel, or safely delete collection requests.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { apiRequest, formatCurrency, formatDate, formatWeight } from '../../lib/api';
import { ConfirmDialog, EmptyState, Modal, PaginationBar, PasswordInput, SkeletonRows, StatusText } from '../../components/UI';
import type { CollectionRequest, PaginatedResponse, User } from '../../types';

interface OperatorWithStats extends User {
  stats: { assignedCount: number; completedCount: number; totalCollectedKg: number };
}

export function AdminOperatorsPage() {
  const [operators, setOperators] = useState<OperatorWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<OperatorWithStats | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OperatorWithStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opSearch, setOpSearch] = useState('');
  const [opStatusFilter, setOpStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [viewingOp, setViewingOp] = useState<{
    operator: User;
    assignedRequests: CollectionRequest[];
    stats: { assignedCount: number; completedCount: number; totalCollectedKg: number };
  } | null>(null);
  const [viewLoading, setViewLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ operators: OperatorWithStats[] }>('/api/admin/operators');
      setOperators(res.operators);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setAddress('');
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (op: OperatorWithStats) => {
    setEditing(op);
    setName(op.name);
    setEmail(op.email);
    setPhone(op.phone);
    setPassword('');
    setAddress(op.address ?? '');
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (editing) {
        await apiRequest(`/api/admin/operators/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            ...(password.trim() ? { newPassword: password } : {}),
          }),
        });
      } else {
        await apiRequest('/api/admin/operators', {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
            address: address.trim(),
          }),
        });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save operator.');
    }
  };

  const toggleActive = async (op: OperatorWithStats) => {
    await apiRequest(`/api/admin/operators/${op.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active: !op.active }),
    });
    await load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    try {
      await apiRequest(`/api/admin/operators/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete operator.');
      setDeleteTarget(null);
    }
  };

  const openDetails = async (op: OperatorWithStats) => {
    setError(null);
    setViewLoading(true);
    try {
      const res = await apiRequest<{
        operator: User;
        assignedRequests: CollectionRequest[];
        stats: { assignedCount: number; completedCount: number; totalCollectedKg: number };
      }>(`/api/admin/operators/${op.id}/details`);
      setViewingOp(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load operator details.');
    } finally {
      setViewLoading(false);
    }
  };

  const filteredOperators = operators.filter((op) => {
    const q = opSearch.trim().toLowerCase();
    const matchesSearch = !q || op.name.toLowerCase().includes(q) || op.email.toLowerCase().includes(q) || op.phone.toLowerCase().includes(q);
    const matchesStatus =
      opStatusFilter === 'ALL' || (opStatusFilter === 'ACTIVE' ? op.active : !op.active);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-muted">Only Admins can create and manage Operator accounts.</p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover"
        >
          <Plus className="w-4 h-4" />
          Create Operator
        </button>
      </div>

      {operators.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={opSearch}
              onChange={(e) => setOpSearch(e.target.value)}
              placeholder="Search operator name, email, or phone..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-surface border border-border rounded-lg"
            />
          </div>
          <select
            value={opStatusFilter}
            onChange={(e) => setOpStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'INACTIVE')}
            className="px-3 py-2 text-xs font-semibold bg-surface border border-border rounded-lg"
          >
            <option value="ALL">All account statuses</option>
            <option value="ACTIVE">Active only</option>
            <option value="INACTIVE">Inactive only</option>
          </select>
        </div>
      )}

      {error && !modalOpen && (
        <div className="px-4 py-3 rounded-lg bg-error-bg border border-error-border text-sm font-medium text-danger-text">{error}</div>
      )}

      {!loading && operators.length === 0 ? (
        <EmptyState
          title="No operator accounts yet"
          description="Create an Operator to assign incoming pickup requests."
          action={
            <button type="button" onClick={openCreate} className="px-4 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover">
              Create First Operator
            </button>
          }
        />
      ) : (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/50 text-sm text-ink">
                  <th className="px-4 py-3 font-bold">Operator</th>
                  <th className="px-4 py-3 font-bold">Phone</th>
                  <th className="px-4 py-3 font-bold text-right">Assigned</th>
                  <th className="px-4 py-3 font-bold text-right">Completed</th>
                  <th className="px-4 py-3 font-bold text-right">Collected</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <SkeletonRows rows={3} cols={7} />
                ) : filteredOperators.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-sm font-medium text-ink-subtle">
                      No operators match your search or status filter.
                    </td>
                  </tr>
                ) : (
                  filteredOperators.map((op) => (
                    <tr key={op.id}>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-ink text-sm">{op.name}</p>
                        <p className="text-xs text-ink-muted">{op.email}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-ink-muted">{op.phone}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-sm font-semibold tabular-nums">{op.stats.assignedCount}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-sm font-semibold tabular-nums">{op.stats.completedCount}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-sm font-semibold tabular-nums">{formatWeight(op.stats.totalCollectedKg)}</td>
                      <td className={`px-4 py-3.5 text-sm font-bold ${op.active ? 'text-pine' : 'text-ink-subtle'}`}>{op.active ? 'Active' : 'Inactive'}</td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetails(op)}
                            disabled={viewLoading}
                            className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-border bg-surface text-ink hover:bg-surface-muted transition-colors"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(op)}
                            className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-pine/30 bg-pine-soft text-pine hover:bg-pine hover:text-white transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleActive(op)}
                            className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-border bg-surface text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
                          >
                            {op.active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(op)}
                            className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-error-border bg-surface text-danger-text hover:bg-error-bg transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit Operator' : 'Create Operator Account'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          {error && <div className="px-3.5 py-2.5 rounded-lg bg-error-bg border border-error-border text-sm font-medium text-danger-text">{error}</div>}
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name (e.g., Rahim Uddin)" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <input type="email" required disabled={Boolean(editing)} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="rahim@cyclegrid.com.bd" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg disabled:opacity-60" />
          <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 17XX-XXXXXX" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Assigned depot (e.g., Tejgaon Depot, Dhaka)" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <PasswordInput
            required={!editing}
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={editing ? 'New password (optional)' : 'Temporary password (min 6 chars)'}
            className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-semibold border border-border rounded-lg hover:bg-surface-muted">Cancel</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover">
              {editing ? 'Update Operator' : 'Create Operator'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(viewingOp)}
        title={viewingOp ? `Operator Details — ${viewingOp.operator.name}` : 'Operator Details'}
        description={viewingOp?.operator.email}
        onClose={() => setViewingOp(null)}
        maxWidth="max-w-2xl"
      >
        {viewingOp && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-surface-muted rounded-lg">
                <p className="text-ink-subtle">Phone</p>
                <p className="font-mono font-medium text-ink mt-0.5">{viewingOp.operator.phone}</p>
              </div>
              <div className="p-3 bg-surface-muted rounded-lg">
                <p className="text-ink-subtle">Assigned</p>
                <p className="font-mono font-semibold text-ink mt-0.5 tabular-nums">{viewingOp.stats.assignedCount}</p>
              </div>
              <div className="p-3 bg-surface-muted rounded-lg">
                <p className="text-ink-subtle">Completed</p>
                <p className="font-mono font-semibold text-pine mt-0.5 tabular-nums">{viewingOp.stats.completedCount}</p>
              </div>
              <div className="p-3 bg-surface-muted rounded-lg">
                <p className="text-ink-subtle">Collected</p>
                <p className="font-mono font-semibold text-ink mt-0.5 tabular-nums">{formatWeight(viewingOp.stats.totalCollectedKg)}</p>
              </div>
            </div>

            {viewingOp.operator.address && (
              <p className="text-xs text-ink-muted">Assigned depot: {viewingOp.operator.address}</p>
            )}

            <div>
              <h3 className="text-sm font-semibold text-ink mb-2">Assigned collection requests</h3>
              {viewingOp.assignedRequests.length === 0 ? (
                <p className="text-xs text-ink-subtle py-4 text-center border border-border rounded-lg">
                  No requests have been assigned to this operator yet.
                </p>
              ) : (
                <div className="border border-border rounded-lg overflow-hidden divide-y divide-border max-h-64 overflow-y-auto">
                  {viewingOp.assignedRequests.map((req) => (
                    <div key={req.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-mono font-medium text-ink">{req.requestNumber}</p>
                        <p className="text-ink-subtle">{req.customerName} · {req.areaName}</p>
                      </div>
                      <div className="text-right">
                        <StatusText status={req.requestStatus} />
                        <p className="font-mono text-ink-subtle mt-0.5">{formatDate(req.scheduledDate ?? req.preferredDate)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name}?`}
        message="Operators with existing assigned collection records cannot be deleted and should be deactivated instead."
        confirmLabel="Delete Operator"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminRequestsPage() {
  const [data, setData] = useState<PaginatedResponse<CollectionRequest> | null>(null);
  const [operators, setOperators] = useState<OperatorWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [paymentStatus, setPaymentStatus] = useState('ALL');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const [selected, setSelected] = useState<CollectionRequest | null>(null);
  const [assignOpId, setAssignOpId] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [actionMode, setActionMode] = useState<'assign' | 'reject' | 'view'>('view');
  const [submitting, setSubmitting] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<CollectionRequest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CollectionRequest | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        pageSize: '8',
        search,
        status,
        paymentStatus,
        sort,
      });
      const [reqRes, opRes] = await Promise.all([
        apiRequest<PaginatedResponse<CollectionRequest>>(`/api/requests?${qs}`),
        apiRequest<{ operators: OperatorWithStats[] }>('/api/admin/operators'),
      ]);
      setData(reqRes);
      setOperators(opRes.operators.filter((o) => o.active));
    } finally {
      setLoading(false);
    }
  }, [page, search, status, paymentStatus, sort]);

  useEffect(() => {
    load();
  }, [load]);

  const openManage = (req: CollectionRequest, mode: 'assign' | 'reject' | 'view') => {
    setSelected(req);
    setActionMode(mode);
    setAssignOpId(req.operatorId ?? operators[0]?.id ?? '');
    setRejectReason('');
    setError(null);
  };

  const handleApproveAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest(`/api/requests/${selected.id}/approve`, {
        method: 'PATCH',
        body: JSON.stringify({ operatorId: assignOpId }),
      });
      setSelected(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to assign operator.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest(`/api/requests/${selected.id}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ reason: rejectReason.trim() }),
      });
      setSelected(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reject request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest(`/api/requests/${cancelTarget.id}/cancel`, { method: 'POST' });
      setCancelTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel request.');
      setCancelTarget(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest(`/api/requests/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot delete this request.');
      setDeleteTarget(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search request # or customer name..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-surface border border-border rounded-lg"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="px-3 py-2 text-xs bg-surface border border-border rounded-lg">
            <option value="ALL">All request statuses</option>
            <option value="REQUESTED">Requested</option>
            <option value="APPROVED">Approved</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COLLECTED">Collected</option>
            <option value="AWAITING_PAYMENT">Awaiting Payment</option>
            <option value="PAID">Paid</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <select value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }} className="px-3 py-2 text-xs bg-surface border border-border rounded-lg">
            <option value="ALL">All payment statuses</option>
            <option value="UNPAID">Unpaid</option>
            <option value="PENDING">Pending</option>
            <option value="PAID">Paid</option>
            <option value="FAILED">Failed</option>
          </select>
          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="px-3 py-2 text-xs bg-surface border border-border rounded-lg">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="preferred_asc">Pickup date (Soonest)</option>
            <option value="preferred_desc">Pickup date (Latest)</option>
            <option value="fee_desc">Highest fee</option>
            <option value="fee_asc">Lowest fee</option>
          </select>
        </div>
      </div>

      {error && !selected && (
        <div className="px-4 py-3 rounded-lg bg-error-bg border border-error-border text-sm text-danger-text">{error}</div>
      )}

      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted/50 text-sm text-ink">
                <th className="px-4 py-3 font-bold">Request #</th>
                <th className="px-4 py-3 font-bold">Customer</th>
                <th className="px-4 py-3 font-bold">Area</th>
                <th className="px-4 py-3 font-bold">Operator</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Payment</th>
                <th className="px-4 py-3 font-bold text-right">Fee</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <SkeletonRows rows={6} cols={8} />
              ) : (
                data?.items.map((req) => {
                  const canAssign = ['REQUESTED', 'APPROVED', 'SCHEDULED'].includes(req.requestStatus);
                  return (
                    <tr key={req.id} className="hover:bg-surface-muted/35">
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-sm font-bold text-ink">{req.requestNumber}</span>
                        <p className="text-xs text-ink-muted">{formatDate(req.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3.5 text-sm font-semibold text-ink">{req.customerName}</td>
                      <td className="px-4 py-3.5 text-sm text-ink-muted">{req.areaName}</td>
                      <td className="px-4 py-3.5 text-sm text-ink-muted">{req.operatorName ?? 'Unassigned'}</td>
                      <td className="px-4 py-3.5"><StatusText status={req.requestStatus} /></td>
                      <td className="px-4 py-3.5"><StatusText status={req.paymentStatus} /></td>
                      <td className="px-4 py-3.5 text-right font-mono text-sm font-bold tabular-nums">
                        {formatCurrency(req.finalFee ?? req.estimatedFee)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openManage(req, 'view')}
                            className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-border bg-surface text-ink hover:bg-surface-muted transition-colors"
                          >
                            View
                          </button>
                          {canAssign && (
                            <>
                              <button
                                type="button"
                                onClick={() => openManage(req, 'assign')}
                                className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-pine/30 bg-pine-soft text-pine hover:bg-pine hover:text-white transition-colors"
                              >
                                {req.requestStatus === 'REQUESTED' ? 'Approve' : 'Reassign'}
                              </button>
                              <button
                                type="button"
                                onClick={() => openManage(req, 'reject')}
                                className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-warn-border bg-warn-bg text-amber-text hover:opacity-85 transition-opacity"
                              >
                                Reject
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancelTarget(req)}
                                className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-border bg-surface text-ink-muted hover:text-danger-text hover:bg-surface-muted transition-colors"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(req)}
                            className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-error-border bg-surface text-danger-text hover:bg-error-bg transition-colors"
                          >
                            Delete
                          </button>
                        </div>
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

      <Modal
        open={Boolean(selected)}
        title={
          actionMode === 'assign'
            ? `Approve & Assign — ${selected?.requestNumber}`
            : actionMode === 'reject'
            ? `Reject Request — ${selected?.requestNumber}`
            : `Request Details — ${selected?.requestNumber}`
        }
        onClose={() => setSelected(null)}
        maxWidth="max-w-lg"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            {error && <div className="px-3.5 py-2.5 rounded-lg bg-error-bg border border-error-border text-sm font-medium text-danger-text">{error}</div>}
            <div className="grid grid-cols-2 gap-3 text-xs border-b border-border pb-3">
              <div>
                <p className="font-bold text-ink-muted">Customer</p>
                <p className="font-bold text-ink text-sm">{selected.customerName}</p>
                <p className="text-ink-muted">{selected.customerPhone}</p>
              </div>
              <div>
                <p className="font-bold text-ink-muted">Location</p>
                <p className="font-bold text-ink text-sm">{selected.pickupAddress}</p>
                <p className="text-ink-muted">{selected.areaName}</p>
              </div>
            </div>

            {actionMode === 'assign' && (
              <form onSubmit={handleApproveAssign} className="space-y-4">
                {operators.length === 0 ? (
                  <p className="text-sm font-medium text-amber-text bg-warn-bg border border-warn-border rounded-lg p-3">
                    No active Operator accounts yet. Create one in Operators first.
                  </p>
                ) : (
                  <div>
                    <label className="block text-sm font-bold text-ink mb-1.5">Select active operator</label>
                    <select
                      value={assignOpId}
                      onChange={(e) => setAssignOpId(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg"
                    >
                      {operators.map((op) => (
                        <option key={op.id} value={op.id}>
                          {op.name} ({op.stats.assignedCount} assigned)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setSelected(null)} className="px-4 py-2 text-sm font-semibold border border-border rounded-lg hover:bg-surface-muted">Cancel</button>
                  <button type="submit" disabled={submitting || operators.length === 0} className="px-5 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover disabled:opacity-45">
                    {submitting ? 'Assigning...' : 'Confirm Assignment'}
                  </button>
                </div>
              </form>
            )}

            {actionMode === 'reject' && (
              <form onSubmit={handleReject} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-ink mb-1.5">Rejection reason</label>
                  <textarea
                    rows={3}
                    required
                    minLength={5}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Explain why this pickup cannot be fulfilled..."
                    className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setSelected(null)} className="px-4 py-2 text-sm font-semibold border border-border rounded-lg hover:bg-surface-muted">Cancel</button>
                  <button type="submit" disabled={submitting} className="px-5 py-2 text-sm font-bold bg-red-700 text-white rounded-lg hover:bg-red-800 disabled:opacity-45">
                    {submitting ? 'Rejecting...' : 'Reject Request'}
                  </button>
                </div>
              </form>
            )}

            {actionMode === 'view' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  {selected.items.map((item) => (
                    <div key={item.categoryId} className="flex justify-between text-xs py-1.5 border-b border-border last:border-b-0">
                      <span className="font-medium text-ink">{item.categoryName}</span>
                      <span className="font-mono text-ink-muted tabular-nums">
                        Est {formatWeight(item.estimatedWeightKg)}
                        {typeof item.actualWeightKg === 'number' && ` · Act ${formatWeight(item.actualWeightKg)}`}
                        {typeof item.recyclableWeightKg === 'number' && ` · Rec ${formatWeight(item.recyclableWeightKg)}`}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-xs pt-2">
                  <span className="text-ink-subtle">Request / Payment Status</span>
                  <div className="flex items-center gap-2">
                    <StatusText status={selected.requestStatus} />
                    <span>·</span>
                    <StatusText status={selected.paymentStatus} />
                  </div>
                </div>
                {selected.rejectionReason && (
                  <p className="text-sm text-danger-text bg-error-bg border border-error-border rounded-lg p-3">
                    Rejection reason: {selected.rejectionReason}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title={`Cancel ${cancelTarget?.requestNumber}?`}
        message="This will cancel the pickup request before collection starts and notify the customer."
        confirmLabel="Cancel Request"
        destructive
        loading={submitting}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.requestNumber}?`}
        message="Requests that already contain collection weights or payment records cannot be deleted and will be protected by the server."
        confirmLabel="Delete Request"
        destructive
        loading={submitting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
