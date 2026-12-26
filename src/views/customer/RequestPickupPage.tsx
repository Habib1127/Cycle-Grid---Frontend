'use client';

/**
 * Customer Pickup Request Flow
 * ----------------------------
 * Multi-step form to select waste categories, enter estimated weights/notes/photos,
 * pick a Bangladesh service area & time slot, review estimated fees, and submit.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from '../../lib/router';
import { useAuth } from '../../lib/auth';
import { apiRequest, formatCurrency, formatLabel, formatWeight } from '../../lib/api';
import { CategoryArtwork } from '../../components/Artwork';
import { ImageUploadField } from '../../components/UI';
import type { CollectionRequest, ServiceArea, WasteCategory } from '../../types';

interface SelectedItemState {
  categoryId: string;
  estimatedWeightKg: string;
  description: string;
  imageUrl?: string;
}

const TIME_SLOTS = [
  '09:00 AM - 12:00 PM',
  '12:00 PM - 03:00 PM',
  '03:00 PM - 06:00 PM',
];

export function RequestPickupPage() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<Record<string, SelectedItemState>>({});
  const [pickupAddress, setPickupAddress] = useState(user?.address ?? '');
  const [areaId, setAreaId] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date(Date.now() + 2 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0]);
  const [instructions, setInstructions] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CollectionRequest | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<{ categories: WasteCategory[] }>('/api/categories?activeOnly=true'),
      apiRequest<{ areas: ServiceArea[] }>('/api/areas?activeOnly=true'),
    ])
      .then(([catRes, areaRes]) => {
        setCategories(catRes.categories);
        setAreas(areaRes.areas);
        if (areaRes.areas.length > 0) setAreaId(areaRes.areas[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const selectedIds = Object.keys(selected);
  const estimatedTotal = useMemo(() => {
    return selectedIds.reduce((sum, id) => {
      const cat = categories.find((c) => c.id === id);
      const w = Number.parseFloat(selected[id].estimatedWeightKg || '0');
      if (!cat || !Number.isFinite(w) || w <= 0) return sum;
      return sum + w * cat.pricePerKg;
    }, 0);
  }, [categories, selected, selectedIds]);

  const toggleCategory = (catId: string) => {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[catId]) {
        delete next[catId];
      } else {
        next[catId] = { categoryId: catId, estimatedWeightKg: '10', description: '' };
      }
      return next;
    });
    setError(null);
  };

  const updateItem = (catId: string, patch: Partial<SelectedItemState>) => {
    setSelected((prev) => ({
      ...prev,
      [catId]: { ...prev[catId], ...patch },
    }));
  };

  const validateAndNext = () => {
    setError(null);
    if (step === 1 && selectedIds.length === 0) {
      setError('Select at least one waste category to continue.');
      return;
    }
    if (step === 2) {
      for (const id of selectedIds) {
        const w = Number.parseFloat(selected[id].estimatedWeightKg);
        if (!Number.isFinite(w) || w <= 0) {
          const cat = categories.find((c) => c.id === id);
          setError(`Enter a valid estimated weight (kg) for ${cat?.name ?? 'selected category'}.`);
          return;
        }
      }
    }
    if (step === 3) {
      if (pickupAddress.trim().length < 5) {
        setError('Enter a complete pickup address.');
        return;
      }
      if (!areaId) {
        setError('Choose an active service area.');
        return;
      }
      if (!preferredDate) {
        setError('Select a preferred pickup date.');
        return;
      }
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ request: CollectionRequest }>('/api/requests', {
        method: 'POST',
        body: JSON.stringify({
          items: selectedIds.map((id) => ({
            categoryId: id,
            estimatedWeightKg: Number.parseFloat(selected[id].estimatedWeightKg),
            description: selected[id].description.trim() || undefined,
            imageUrl: selected[id].imageUrl || undefined,
          })),
          pickupAddress: pickupAddress.trim(),
          areaId,
          preferredDate,
          preferredTimeSlot,
          instructions: instructions.trim() || undefined,
        }),
      });
      setCreated(res.request);
      setStep(5);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="h-80 bg-surface border border-border rounded-xl animate-pulse" />;
  }

  if (step === 5 && created) {
    return (
      <div className="max-w-xl mx-auto bg-surface border border-border rounded-xl p-8 text-center animate-fade-in">
        <CheckCircle2 className="w-10 h-10 text-pine mx-auto mb-3" />
        <h2 className="text-2xl font-display font-bold text-ink">Pickup request submitted</h2>
        <p className="text-sm text-ink-muted mt-2">
          Your request number is <span className="font-mono font-semibold text-ink">{created.requestNumber}</span>. It has been sent to administration for review and operator assignment.
        </p>
        <div className="mt-6 py-4 px-5 bg-surface-muted rounded-lg text-left text-sm space-y-1.5">
          <div className="flex justify-between">
            <span className="text-ink-subtle">Request Status</span>
            <span className="font-semibold text-ink">{formatLabel(created.requestStatus)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-subtle">Payment Status</span>
            <span className="font-semibold text-ink">{formatLabel(created.paymentStatus)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-subtle">Estimated Collection Fee</span>
            <span className="font-mono font-semibold text-pine tabular-nums">{formatCurrency(created.estimatedFee)}</span>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to={`/dashboard/requests/${created.id}`}
            className="px-5 py-2.5 text-sm font-medium bg-pine text-white rounded-lg hover:bg-pine-hover"
          >
            View Request Details
          </Link>
          <Link
            to="/dashboard/requests"
            className="px-5 py-2.5 text-sm font-medium border border-border text-ink rounded-lg hover:bg-surface-muted"
          >
            My Collection Requests
          </Link>
        </div>
      </div>
    );
  }

  const steps = ['Categories', 'Quantities', 'Pickup Info', 'Review'];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Stepper */}
      <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto pb-1">
        {steps.map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const done = step > num;
          return (
            <div key={label} className="flex items-center gap-2 shrink-0">
              <span
                className={`w-6 h-6 rounded-full text-xs font-mono font-semibold flex items-center justify-center ${
                  done
                    ? 'bg-pine text-white'
                    : active
                    ? 'bg-pine text-white'
                    : 'bg-surface border border-border text-ink-subtle'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : num}
              </span>
              <span className={`text-sm font-bold whitespace-nowrap ${active ? 'text-ink' : 'text-ink-subtle'}`}>
                {label}
              </span>
              {idx < steps.length - 1 && <div className="w-6 h-px bg-border" />}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-error-bg border border-error-border text-sm text-danger-text">
          {error}
        </div>
      )}

      {/* Step 1: Categories */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-display font-semibold text-ink">Step 1: Select waste categories</h2>
            <span className="text-xs text-ink-subtle">{selectedIds.length} selected</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => {
              const isSelected = Boolean(selected[cat.id]);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`text-left rounded-xl overflow-hidden border transition-colors ${
                    isSelected ? 'border-pine ring-1 ring-pine bg-pine-soft/30' : 'border-border bg-surface hover:border-border-strong'
                  }`}
                >
                  <CategoryArtwork artworkKey={cat.artworkKey} imageUrl={cat.imageUrl} alt={cat.name} className="h-32 w-full border-b border-border" />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">{cat.name}</span>
                      {isSelected && <Check className="w-4 h-4 text-pine shrink-0" />}
                    </div>
                    <p className="text-xs font-mono text-pine mt-1 tabular-nums">{formatCurrency(cat.pricePerKg)}/kg</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: Quantities */}
      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-lg font-display font-semibold text-ink">Step 2: Estimated quantities</h2>
          <p className="text-xs text-ink-muted">
            Estimated weight is used for route planning and initial pricing. Final invoices use the actual weight recorded by the operator.
          </p>
          <div className="space-y-4">
            {selectedIds.map((id) => {
              const cat = categories.find((c) => c.id === id);
              if (!cat) return null;
              const entry = selected[id];
              const sub = (Number.parseFloat(entry.estimatedWeightKg) || 0) * cat.pricePerKg;
              return (
                <div key={id} className="bg-surface border border-border rounded-xl p-5 space-y-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-ink">{cat.name}</h3>
                      <p className="text-xs font-mono text-ink-subtle tabular-nums">
                        Unit rate: {formatCurrency(cat.pricePerKg)}/kg
                      </p>
                    </div>
                    <span className="text-sm font-mono font-semibold text-pine tabular-nums">
                      Est. {formatCurrency(sub)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-ink mb-1.5">
                        Estimated weight (kg)
                      </label>
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        value={entry.estimatedWeightKg}
                        onChange={(e) => updateItem(id, { estimatedWeightKg: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg font-mono tabular-nums focus:border-pine focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink mb-1.5">
                        Description (optional)
                      </label>
                      <input
                        type="text"
                        value={entry.description}
                        onChange={(e) => updateItem(id, { description: e.target.value })}
                        placeholder="e.g., 4 bags of rinsed PET bottles"
                        className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
                      />
                    </div>
                  </div>
                  <ImageUploadField
                    label="Waste photo (optional)"
                    value={entry.imageUrl}
                    onChange={(dataUrl) => updateItem(id, { imageUrl: dataUrl })}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 3: Pickup Information */}
      {step === 3 && (
        <div className="bg-surface border border-border rounded-xl p-6 space-y-5">
          <h2 className="text-xl font-display font-bold text-ink">Step 3: Pickup information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-ink mb-1.5">Pickup address</label>
              <input
                type="text"
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                placeholder="House 12, Road 5, Dhanmondi, Dhaka 1209"
                className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-1.5">Active service area</label>
              <select
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              >
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} — {a.city}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-1.5">Preferred pickup date</label>
              <input
                type="date"
                value={preferredDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg font-mono focus:border-pine focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-1.5">Preferred time slot</label>
              <select
                value={preferredTimeSlot}
                onChange={(e) => setPreferredTimeSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-ink mb-1.5">Additional instructions (optional)</label>
              <input
                type="text"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Gate number, floor, landmark"
                className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-border rounded-lg focus:border-pine focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Review */}
      {step === 4 && (
        <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
          <div>
            <h2 className="text-lg font-display font-semibold text-ink">Step 4: Review pickup request</h2>
            <p className="text-xs text-ink-muted mt-1">
              Confirm your selected categories, estimated quantities, and pickup schedule before submitting.
            </p>
          </div>

          <div className="overflow-x-auto border border-border rounded-lg">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-surface-muted/60 border-b border-border text-sm text-ink">
                  <th className="px-4 py-3 font-bold">Category</th>
                  <th className="px-4 py-3 font-bold text-right">Est. Weight</th>
                  <th className="px-4 py-3 font-bold text-right">Unit Price</th>
                  <th className="px-4 py-3 font-bold text-right">Est. Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {selectedIds.map((id) => {
                  const cat = categories.find((c) => c.id === id);
                  if (!cat) return null;
                  const w = Number.parseFloat(selected[id].estimatedWeightKg || '0');
                  return (
                    <tr key={id}>
                      <td className="px-4 py-3 font-medium text-ink">{cat.name}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">{formatWeight(w)}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">{formatCurrency(cat.pricePerKg)}/kg</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs font-semibold text-ink">
                        {formatCurrency(w * cat.pricePerKg)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-ink-subtle">Pickup address</p>
              <p className="font-medium text-ink mt-0.5">{pickupAddress}</p>
              <p className="text-xs text-ink-muted mt-0.5">
                {areas.find((a) => a.id === areaId)?.name}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-subtle">Preferred schedule</p>
              <p className="font-medium text-ink mt-0.5 font-mono">{preferredDate}</p>
              <p className="text-xs text-ink-muted mt-0.5">{preferredTimeSlot}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-border flex items-baseline justify-between">
            <span className="text-sm font-medium text-ink">Estimated collection fee</span>
            <span className="text-2xl font-display font-bold text-pine tabular-nums">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>
        </div>
      )}

      {/* Wizard Navigation */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1 || submitting}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={validateAndNext}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium text-white bg-pine rounded-lg hover:bg-pine-hover"
          >
            Continue
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-pine rounded-lg hover:bg-pine-hover disabled:opacity-60"
          >
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        )}
      </div>
    </div>
  );
}
