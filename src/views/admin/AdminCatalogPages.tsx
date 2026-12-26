'use client';

/**
 * Admin Catalog Management (Categories, Areas, Recycling Centers)
 * ---------------------------------------------------------------
 * Full CRUD management for waste categories (pricing & photos), Bangladesh
 * service areas, and recycling centers with activation toggles and safe deletes.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiRequest, formatCurrency } from '../../lib/api';
import { CategoryArtwork } from '../../components/Artwork';
import { ConfirmDialog, ImageUploadField, Modal } from '../../components/UI';
import type { CategoryArtworkKey, RecyclingCenter, ServiceArea, WasteCategory } from '../../types';

const ARTWORK_OPTIONS: CategoryArtworkKey[] = [
  'plastic',
  'paper',
  'glass',
  'metal',
  'ewaste',
  'organic',
  'textile',
  'general',
];

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WasteCategory | null>(null);
  const [viewing, setViewing] = useState<WasteCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WasteCategory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [examplesText, setExamplesText] = useState('');
  const [pricePerKg, setPricePerKg] = useState('45');
  const [artworkKey, setArtworkKey] = useState<CategoryArtworkKey>('plastic');
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const [active, setActive] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ categories: WasteCategory[] }>('/api/categories');
      setCategories(res.categories);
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
    setDescription('');
    setExamplesText('Bottles, clean containers');
    setPricePerKg('45');
    setArtworkKey('plastic');
    setImageUrl(undefined);
    setActive(true);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: WasteCategory) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setExamplesText(cat.examples.join(', '));
    setPricePerKg(String(cat.pricePerKg));
    setArtworkKey(cat.artworkKey);
    setImageUrl(cat.imageUrl);
    setActive(cat.active);
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const examples = examplesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (examples.length === 0) {
      setError('Enter at least one accepted waste example.');
      setSaving(false);
      return;
    }
    try {
      const body = {
        name: name.trim(),
        description: description.trim(),
        examples,
        pricePerKg: Number.parseFloat(pricePerKg),
        artworkKey,
        imageUrl: imageUrl ?? null,
        active,
      };
      if (editing) {
        await apiRequest(`/api/admin/categories/${editing.id}`, { method: 'PATCH', body: JSON.stringify(body) });
      } else {
        await apiRequest('/api/admin/categories', { method: 'POST', body: JSON.stringify(body) });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat: WasteCategory) => {
    await apiRequest(`/api/admin/categories/${cat.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active: !cat.active }),
    });
    await load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    try {
      await apiRequest(`/api/admin/categories/${deleteTarget.id}`, { method: 'DELETE' });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete category.');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-muted">
          Categories power Services, Categories, and live pickup pricing.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {error && !modalOpen && (
        <div className="px-4 py-3 rounded-lg bg-error-bg border border-error-border text-sm font-medium text-danger-text">{error}</div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 bg-surface border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-surface border border-border rounded-xl overflow-hidden flex flex-col">
              <CategoryArtwork artworkKey={cat.artworkKey} imageUrl={cat.imageUrl} alt={cat.name} className="h-36 w-full border-b border-border" />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-display font-bold text-ink">{cat.name}</h3>
                  <span className="text-sm font-mono font-bold text-pine tabular-nums">
                    {formatCurrency(cat.pricePerKg)}/kg
                  </span>
                </div>
                <p className="text-sm text-ink-muted mt-1.5 leading-relaxed flex-1">{cat.description}</p>
                <div className="mt-3 text-xs font-bold text-ink-muted flex items-center justify-between">
                  <span className={cat.active ? 'text-pine' : 'text-ink-subtle'}>{cat.active ? 'Active' : 'Inactive'}</span>
                  <span>{cat.usageCount ?? 0} linked requests</span>
                </div>
                <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewing(cat)}
                      className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-pine/30 bg-pine-soft text-pine hover:bg-pine hover:text-white transition-colors"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-border bg-surface text-ink hover:bg-surface-muted transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(cat)}
                      className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-border bg-surface text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
                    >
                      {cat.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-error-border bg-surface text-danger-text hover:bg-error-bg transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? 'Edit Waste Category' : 'Add Waste Category'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && <div className="px-3.5 py-2.5 rounded-lg bg-error-bg border border-error-border text-sm text-danger-text">{error}</div>}
          <div>
            <label className="block text-sm font-bold text-ink mb-1">Category name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-ink mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-ink mb-1">Accepted waste examples (comma-separated)</label>
            <input
              type="text"
              value={examplesText}
              onChange={(e) => setExamplesText(e.target.value)}
              required
              className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-ink mb-1">Price per kg</label>
              <input
                type="number"
                min="0.1"
                step="0.5"
                value={pricePerKg}
                onChange={(e) => setPricePerKg(e.target.value)}
                required
                className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg font-mono font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-ink mb-1">Default illustration</label>
              <select
                value={artworkKey}
                onChange={(e) => setArtworkKey(e.target.value as CategoryArtworkKey)}
                className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg capitalize"
              >
                {ARTWORK_OPTIONS.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>
          </div>
          <ImageUploadField label="Category image (optional override)" value={imageUrl} onChange={setImageUrl} />
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            Active for new customer pickup requests
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-semibold border border-border rounded-lg hover:bg-surface-muted">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(viewing)}
        title={viewing?.name ?? 'Category Details'}
        description={viewing ? `${formatCurrency(viewing.pricePerKg)} per kg · ${viewing.active ? 'Active' : 'Inactive'}` : undefined}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-4">
            <CategoryArtwork
              artworkKey={viewing.artworkKey}
              imageUrl={viewing.imageUrl}
              alt={viewing.name}
              className="h-44 w-full rounded-lg border border-border overflow-hidden"
            />
            <p className="text-sm text-ink-muted leading-relaxed">{viewing.description}</p>
            <div className="pt-3 border-t border-border space-y-2 text-sm">
              <p className="font-medium text-ink">Accepted waste examples</p>
              <ul className="list-disc pl-5 text-ink-muted space-y-1">
                {viewing.examples.map((ex) => (
                  <li key={ex}>{ex}</li>
                ))}
              </ul>
            </div>
            <div className="pt-3 border-t border-border flex items-center justify-between text-xs font-semibold text-ink-muted">
              <span>Linked collection requests: {viewing.usageCount ?? 0}</span>
              <button
                type="button"
                onClick={() => {
                  const target = viewing;
                  setViewing(null);
                  openEdit(target);
                }}
                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-pine text-white hover:bg-pine-hover transition-colors"
              >
                Edit Category
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name}?`}
        message="Categories used in existing collection requests cannot be deleted and must be deactivated instead."
        confirmLabel="Delete Category"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export function AdminAreasPage() {
  const [tab, setTab] = useState<'areas' | 'centers'>('areas');
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [areaModal, setAreaModal] = useState(false);
  const [editArea, setEditArea] = useState<ServiceArea | null>(null);
  const [areaName, setAreaName] = useState('');
  const [areaCity, setAreaCity] = useState('');
  const [areaDesc, setAreaDesc] = useState('');
  const [areaActive, setAreaActive] = useState(true);

  const [centerModal, setCenterModal] = useState(false);
  const [editCenter, setEditCenter] = useState<RecyclingCenter | null>(null);
  const [deleteCenterTarget, setDeleteCenterTarget] = useState<RecyclingCenter | null>(null);
  const [ctrName, setCtrName] = useState('');
  const [ctrCity, setCtrCity] = useState('');
  const [ctrAddress, setCtrAddress] = useState('');
  const [ctrTypes, setCtrTypes] = useState('');
  const [ctrActive, setCtrActive] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, cRes] = await Promise.all([
        apiRequest<{ areas: ServiceArea[] }>('/api/areas'),
        apiRequest<{ centers: RecyclingCenter[] }>('/api/recycling-centers'),
      ]);
      setAreas(aRes.areas);
      setCenters(cRes.centers);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveArea = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const body = { name: areaName.trim(), city: areaCity.trim(), description: areaDesc.trim(), active: areaActive };
      if (editArea) await apiRequest(`/api/admin/areas/${editArea.id}`, { method: 'PATCH', body: JSON.stringify(body) });
      else await apiRequest('/api/admin/areas', { method: 'POST', body: JSON.stringify(body) });
      setAreaModal(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save service area.');
    }
  };

  const toggleAreaActive = async (a: ServiceArea) => {
    setError(null);
    try {
      await apiRequest(`/api/admin/areas/${a.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !a.active }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update area status.');
    }
  };

  const deleteArea = async (id: string) => {
    setError(null);
    try {
      await apiRequest(`/api/admin/areas/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete area.');
    }
  };

  const openEditCenter = (c: RecyclingCenter) => {
    setEditCenter(c);
    setCtrName(c.name);
    setCtrCity(c.city);
    setCtrAddress(c.address);
    setCtrTypes(c.acceptedTypes.join(', '));
    setCtrActive(c.active);
    setCenterModal(true);
  };

  const saveCenter = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const payload = {
        name: ctrName.trim(),
        city: ctrCity.trim(),
        address: ctrAddress.trim(),
        acceptedTypes: ctrTypes.split(',').map((s) => s.trim()).filter(Boolean),
        active: ctrActive,
      };
      if (editCenter) {
        await apiRequest(`/api/admin/recycling-centers/${editCenter.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/api/admin/recycling-centers', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setCenterModal(false);
      setEditCenter(null);
      setCtrName('');
      setCtrCity('');
      setCtrAddress('');
      setCtrTypes('');
      setCtrActive(true);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save recycling center.');
    }
  };

  const toggleCenterActive = async (c: RecyclingCenter) => {
    setError(null);
    try {
      await apiRequest(`/api/admin/recycling-centers/${c.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !c.active }),
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update recycling center status.');
    }
  };

  const handleDeleteCenter = async () => {
    if (!deleteCenterTarget) return;
    setError(null);
    try {
      await apiRequest(`/api/admin/recycling-centers/${deleteCenterTarget.id}`, { method: 'DELETE' });
      setDeleteCenterTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete recycling center.');
      setDeleteCenterTarget(null);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-surface-muted rounded-lg">
          <button
            type="button"
            onClick={() => setTab('areas')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md ${tab === 'areas' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted'}`}
          >
            Service Areas ({areas.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('centers')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-md ${tab === 'centers' ? 'bg-surface text-ink shadow-xs' : 'text-ink-muted'}`}
          >
            Recycling Centers ({centers.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (tab === 'areas') {
              setEditArea(null);
              setAreaName('');
              setAreaCity('');
              setAreaDesc('');
              setAreaActive(true);
              setAreaModal(true);
            } else {
              setEditCenter(null);
              setCtrName('');
              setCtrCity('');
              setCtrAddress('');
              setCtrTypes('');
              setCtrActive(true);
              setCenterModal(true);
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover"
        >
          <Plus className="w-4 h-4" />
          {tab === 'areas' ? 'Add Service Area' : 'Add Recycling Center'}
        </button>
      </div>

      {error && <div className="px-4 py-3 rounded-lg bg-error-bg border border-error-border text-sm font-medium text-danger-text">{error}</div>}

      {loading ? (
        <div className="h-64 bg-surface border border-border rounded-xl animate-pulse" />
      ) : tab === 'areas' ? (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-muted/50 text-sm text-ink">
                  <th className="px-4 py-3 font-bold">Area Name</th>
                  <th className="px-4 py-3 font-bold">City / District</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Requests</th>
                  <th className="px-4 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {areas.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3">
                      <p className="font-bold text-ink text-sm">{a.name}</p>
                      <p className="text-xs text-ink-muted max-w-sm truncate">{a.description}</p>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-ink-muted">{a.city}</td>
                    <td className={`px-4 py-3 text-sm font-bold ${a.active ? 'text-pine' : 'text-ink-subtle'}`}>{a.active ? 'Active' : 'Inactive'}</td>
                    <td className="px-4 py-3 text-right font-mono text-sm font-semibold tabular-nums">{a.requestCount ?? 0}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditArea(a);
                            setAreaName(a.name);
                            setAreaCity(a.city);
                            setAreaDesc(a.description);
                            setAreaActive(a.active);
                            setAreaModal(true);
                          }}
                          className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-pine/30 bg-pine-soft text-pine hover:bg-pine hover:text-white transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleAreaActive(a)}
                          className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-border bg-surface text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
                        >
                          {a.active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteArea(a.id)}
                          className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-error-border bg-surface text-danger-text hover:bg-error-bg transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {centers.map((c) => (
            <div key={c.id} className="bg-surface border border-border rounded-xl p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-display font-bold text-ink">{c.name}</h3>
                <span className={`text-xs font-bold ${c.active ? 'text-pine' : 'text-ink-subtle'}`}>
                  {c.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-sm text-ink-muted mt-1">{c.address} · {c.city}</p>
              <p className="text-sm font-medium text-ink-muted mt-3 pt-3 border-t border-border flex-1">
                Accepts: {c.acceptedTypes.join(' · ')}
              </p>
              <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditCenter(c)}
                    className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-pine/30 bg-pine-soft text-pine hover:bg-pine hover:text-white transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCenterActive(c)}
                    className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-border bg-surface text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors"
                  >
                    {c.active ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteCenterTarget(c)}
                  className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-error-border bg-surface text-danger-text hover:bg-error-bg transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={areaModal} title={editArea ? 'Edit Service Area' : 'Add Service Area'} onClose={() => setAreaModal(false)}>
        <form onSubmit={saveArea} className="space-y-4">
          <input type="text" required value={areaName} onChange={(e) => setAreaName(e.target.value)} placeholder="Area name (e.g., Dhanmondi)" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <input type="text" required value={areaCity} onChange={(e) => setAreaCity(e.target.value)} placeholder="City or district (e.g., Dhaka)" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <textarea rows={2} required value={areaDesc} onChange={(e) => setAreaDesc(e.target.value)} placeholder="Short coverage description" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
            <input type="checkbox" checked={areaActive} onChange={(e) => setAreaActive(e.target.checked)} />
            Active service area
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAreaModal(false)} className="px-4 py-2 text-sm font-semibold border border-border rounded-lg hover:bg-surface-muted">Cancel</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover">Save Area</button>
          </div>
        </form>
      </Modal>

      <Modal open={centerModal} title={editCenter ? 'Edit Recycling Center' : 'Add Recycling Center'} onClose={() => setCenterModal(false)}>
        <form onSubmit={saveCenter} className="space-y-4">
          <input type="text" required value={ctrName} onChange={(e) => setCtrName(e.target.value)} placeholder="Facility name (e.g., Matuail Recycling Hub)" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <input type="text" required value={ctrCity} onChange={(e) => setCtrCity(e.target.value)} placeholder="City (e.g., Dhaka)" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <input type="text" required value={ctrAddress} onChange={(e) => setCtrAddress(e.target.value)} placeholder="Address (e.g., Matuail, Demra, Dhaka 1362)" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <input type="text" required value={ctrTypes} onChange={(e) => setCtrTypes(e.target.value)} placeholder="Accepted types (comma-separated)" className="w-full px-3.5 py-2 text-sm bg-canvas border border-border rounded-lg" />
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
            <input type="checkbox" checked={ctrActive} onChange={(e) => setCtrActive(e.target.checked)} />
            Active recycling center
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCenterModal(false)} className="px-4 py-2 text-sm font-semibold border border-border rounded-lg hover:bg-surface-muted">Cancel</button>
            <button type="submit" className="px-5 py-2 text-sm font-bold bg-pine text-white rounded-lg hover:bg-pine-hover">Save Center</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteCenterTarget)}
        title={`Delete ${deleteCenterTarget?.name}?`}
        message="Recycling centers referenced in processed collection records cannot be deleted and should be deactivated instead."
        confirmLabel="Delete Center"
        destructive
        onConfirm={handleDeleteCenter}
        onCancel={() => setDeleteCenterTarget(null)}
      />
    </div>
  );
}
