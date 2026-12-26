'use client';

/**
 * Reusable UI Primitives
 * ----------------------
 * Shared accessible components including PasswordInput (with eye toggle),
 * StatusText, Modal, ConfirmDialog, PaginationBar, EmptyState, SkeletonRows,
 * and validated ImageUploadField.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, Upload, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { PaymentStatus, ProcessingStatus, RequestStatus } from '../types';

const STATUS_LABELS: Record<string, { label: string; colorClass: string; dotColor: string }> = {
  REQUESTED: { label: 'Requested', colorClass: 'text-amber-text', dotColor: '#B45309' },
  APPROVED: { label: 'Approved', colorClass: 'text-info-text', dotColor: '#1D4ED8' },
  SCHEDULED: { label: 'Scheduled', colorClass: 'text-info-text', dotColor: '#1D4ED8' },
  COLLECTED: { label: 'Collected', colorClass: 'text-pine', dotColor: '#165A3E' },
  AWAITING_PAYMENT: { label: 'Awaiting Payment', colorClass: 'text-amber-text', dotColor: '#B45309' },
  PAID: { label: 'Paid', colorClass: 'text-pine', dotColor: '#166534' },
  COMPLETED: { label: 'Completed', colorClass: 'text-pine', dotColor: '#166534' },
  REJECTED: { label: 'Rejected', colorClass: 'text-danger-text', dotColor: '#B91C1C' },
  CANCELLED: { label: 'Cancelled', colorClass: 'text-ink-subtle', dotColor: '#66736A' },
  UNPAID: { label: 'Unpaid', colorClass: 'text-ink-muted', dotColor: '#66736A' },
  PENDING: { label: 'Pending', colorClass: 'text-amber-text', dotColor: '#B45309' },
  FAILED: { label: 'Failed', colorClass: 'text-danger-text', dotColor: '#B91C1C' },
  PROCESSED: { label: 'Processed', colorClass: 'text-pine', dotColor: '#166534' },
};

// Clean unboxed typographic status label (zero pill capsules)
export function StatusText({ status }: { status: RequestStatus | PaymentStatus | ProcessingStatus | string }) {
  const cfg = STATUS_LABELS[status] ?? { label: status, colorClass: 'text-ink-muted', dotColor: '#66736A' };
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-bold whitespace-nowrap ${cfg.colorClass}`}>
      <span
        aria-hidden="true"
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: cfg.dotColor }}
      />
      {cfg.label}
    </span>
  );
}

export function PasswordInput({
  id,
  value,
  onChange,
  placeholder = '••••••••',
  required,
  minLength,
  autoComplete,
  className = '',
  name,
}: {
  id?: string;
  name?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
  className?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full px-3.5 py-2.5 pr-11 text-sm text-ink bg-surface border border-border rounded-lg focus:outline-none focus:border-pine ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

export function Modal({
  open,
  title,
  description,
  onClose,
  maxWidth = 'max-w-lg',
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  maxWidth?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`w-full ${maxWidth} bg-surface border border-border rounded-xl shadow-lg max-h-[90vh] flex flex-col animate-fade-in`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-border shrink-0">
          <div>
            <h2 id="modal-title" className="text-xl font-bold text-ink">
              {title}
            </h2>
            {description && <p className="text-sm font-medium text-ink-muted mt-0.5">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg border border-border text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onCancel} maxWidth="max-w-md">
      <p className="text-sm font-medium text-ink-muted leading-relaxed">{message}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-4 py-2 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={`px-4 py-2 text-sm font-semibold text-white rounded-lg transition-colors whitespace-nowrap disabled:opacity-60 ${
            destructive ? 'bg-red-700 hover:bg-red-800' : 'bg-pine hover:bg-pine-hover'
          }`}
        >
          {loading ? 'Processing...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function SkeletonRows({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className="border-b border-border">
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c} className="px-4 py-3.5">
              <div className="h-4 bg-surface-muted rounded animate-pulse w-3/4" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-12 px-6 text-center bg-surface border border-border rounded-xl">
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="text-sm text-ink-muted mt-1.5 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PaginationBar({
  page,
  totalPages,
  total,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (next: number) => void;
}) {
  if (total === 0) return null;
  return (
    <div className="flex items-center justify-between gap-4 pt-4 text-sm font-medium text-ink-muted">
      <span className="tabular-nums">
        Page {page} of {totalPages} · {total} records
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 px-3.5 py-2 bg-surface border border-border rounded-lg text-ink font-semibold hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          Prev
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 px-3.5 py-2 bg-surface border border-border rounded-lg text-ink font-semibold hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
  hint = 'PNG, JPG, or WebP up to 2 MB',
}: {
  label: string;
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);

  const handleFile = (file?: File) => {
    setError(null);
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Unsupported file format. Please choose a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be 2 MB or smaller.');
      return;
    }
    setReading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      try {
        const res = await apiRequest<{ url: string }>('/api/uploads/image', {
          method: 'POST',
          body: JSON.stringify({ dataUrl }),
        });
        onChange(res.url);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to upload image.');
      } finally {
        setReading(false);
      }
    };
    reader.onerror = () => {
      setError('Could not read the selected file.');
      setReading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-bold text-ink">{label}</label>
      <div className="flex items-center gap-4">
        {value ? (
          <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-border shrink-0 bg-surface-muted">
            <img src={value} alt="Uploaded preview" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(undefined)}
              aria-label="Remove image"
              className="absolute top-0.5 right-0.5 p-0.5 bg-ink/75 text-white rounded"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : null}
        <div className="flex-1">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={reading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            {reading ? 'Uploading...' : value ? 'Replace image' : 'Upload image'}
          </button>
          <p className="text-xs font-medium text-ink-subtle mt-1">{hint}</p>
          {error && <p className="text-xs font-semibold text-danger-text mt-1">{error}</p>}
        </div>
      </div>
    </div>
  );
}
