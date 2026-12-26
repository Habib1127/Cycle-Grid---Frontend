'use client';

/**
 * Public Informational & Error Pages
 * ----------------------------------
 * Contains About, Services, dynamic Waste Categories (with details modal),
 * Privacy Policy, Terms & Conditions, and custom 401/403/404/500 error views.
 */

import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, MapPin, Recycle, ShieldAlert } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { useAuth } from '../lib/auth';
import { apiRequest, formatCurrency } from '../lib/api';
import { CategoryArtwork } from '../components/Artwork';
import { Modal } from '../components/UI';
import type { RecyclingCenter, WasteCategory } from '../types';

export function AboutPage() {
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);

  useEffect(() => {
    apiRequest<{ centers: RecyclingCenter[] }>('/api/recycling-centers?activeOnly=true')
      .then((res) => setCenters(res.centers))
      .catch(() => undefined);
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 animate-fade-in space-y-14">
      <div className="max-w-3xl">
        <p className="text-sm sm:text-base font-bold text-pine mb-1.5">About CycleGrid</p>
        <h1 className="text-4xl font-display font-bold text-ink">
          Responsible waste recovery across Bangladesh
        </h1>
        <p className="mt-4 text-base font-medium text-ink-muted leading-relaxed">
          We connect homes, offices, operators, and recycling facilities with actual-weight billing and clear recovery tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: 'Fair unit pricing',
            desc: 'Category rates are managed transparently by administrators and locked to each request upon submission so billing stays predictable.',
          },
          {
            title: 'Three clear roles',
            desc: 'Customers book and verify pickups, Operators execute scheduled collections and sorting, and Administrators oversee quality and dispatch.',
          },
          {
            title: 'Verified processing',
            desc: 'Every completed request balances recyclable and non-recyclable weights against actual collected weight before closing.',
          },
        ].map((card) => (
          <div key={card.title} className="bg-surface border border-border rounded-xl p-6">
            <h2 className="text-lg font-display font-semibold text-ink">{card.title}</h2>
            <p className="text-sm text-ink-muted mt-2 leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>

      <section className="space-y-5">
        <h2 className="text-2xl font-display font-bold text-ink">Certified recycling facilities</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {centers.map((center) => (
            <div key={center.id} className="bg-surface border border-border rounded-xl p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-pine mb-2">
                <MapPin className="w-4 h-4" />
                {center.city}
              </div>
              <h3 className="text-base font-display font-bold text-ink">{center.name}</h3>
              <p className="text-sm text-ink-muted mt-1">{center.address}</p>
              <p className="text-xs text-ink-muted mt-3 pt-3 border-t border-border">
                {center.acceptedTypes.join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// Derived directly from Admin-managed active waste categories (no duplicate service table)
export function ServicesPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ categories: WasteCategory[] }>('/api/categories?activeOnly=true')
      .then((res) => setCategories(res.categories))
      .finally(() => setLoading(false));
  }, []);

  const handleRequest = () => {
    if (user?.role === 'CUSTOMER') navigate('/dashboard/request-pickup');
    else navigate('/register');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="max-w-2xl">
          <p className="text-sm sm:text-base font-bold text-pine mb-1.5">Collection Services</p>
          <h1 className="text-4xl font-display font-bold text-ink">Pickup services</h1>
          <p className="mt-3 text-base font-medium text-ink-muted leading-relaxed">
            Live services powered by active waste categories and rates.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRequest}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-pine rounded-lg hover:bg-pine-hover transition-colors whitespace-nowrap shrink-0"
        >
          Request Pickup
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-52 bg-surface border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-surface border border-border rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-5"
            >
              <div className="sm:col-span-2">
                <CategoryArtwork
                  artworkKey={cat.artworkKey}
                  imageUrl={cat.imageUrl}
                  alt={cat.name}
                  className="h-44 sm:h-full w-full"
                />
              </div>
              <div className="sm:col-span-3 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-lg font-display font-bold text-ink">{cat.name}</h2>
                    <span className="text-sm font-mono font-bold text-pine tabular-nums whitespace-nowrap">
                      {formatCurrency(cat.pricePerKg)}/kg
                    </span>
                  </div>
                  <p className="text-sm text-ink-muted mt-2 leading-relaxed">{cat.description}</p>
                  <p className="text-sm font-medium text-ink-muted mt-3">
                    Includes: {cat.examples.slice(0, 3).join(' · ')}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm text-pine font-bold">
                    <Recycle className="w-4 h-4" />
                    Verified sorting
                  </span>
                  <button
                    type="button"
                    onClick={handleRequest}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold text-white bg-pine rounded-lg hover:bg-pine-hover transition-colors whitespace-nowrap"
                  >
                    Request Pickup
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CategoriesPage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState<WasteCategory | null>(null);

  useEffect(() => {
    apiRequest<{ categories: WasteCategory[] }>('/api/categories?activeOnly=true')
      .then((res) => setCategories(res.categories))
      .finally(() => setLoading(false));
  }, []);

  const handleRequest = () => {
    if (user?.role === 'CUSTOMER') navigate('/dashboard/request-pickup');
    else navigate('/register');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 animate-fade-in">
      <div className="max-w-2xl mb-10">
        <p className="text-sm sm:text-base font-bold text-pine mb-1.5">Live Catalog</p>
        <h1 className="text-4xl font-display font-bold text-ink">Waste categories & rates</h1>
        <p className="mt-3 text-base font-medium text-ink-muted leading-relaxed">
          Per-kilogram collection rates managed live from the platform catalog.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-80 bg-surface border border-border rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <article key={cat.id} className="bg-surface border border-border rounded-xl overflow-hidden flex flex-col">
              <CategoryArtwork
                artworkKey={cat.artworkKey}
                imageUrl={cat.imageUrl}
                alt={cat.name}
                className="h-44 w-full border-b border-border"
              />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-lg font-display font-bold text-ink">{cat.name}</h2>
                  <span className="text-base font-mono font-bold text-pine tabular-nums">
                    {formatCurrency(cat.pricePerKg)}/kg
                  </span>
                </div>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed">{cat.description}</p>
                <div className="mt-4 space-y-1 flex-1">
                  <p className="text-sm font-bold text-ink">Accepted examples</p>
                  <p className="text-sm text-ink-muted leading-relaxed">{cat.examples.join(' · ')}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-border flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCat(cat)}
                    className="px-3.5 py-2 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap"
                  >
                    View details
                  </button>
                  <button
                    type="button"
                    onClick={handleRequest}
                    className="px-3.5 py-2 text-sm font-bold text-white bg-pine rounded-lg hover:bg-pine-hover transition-colors whitespace-nowrap"
                  >
                    Request Pickup
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(activeCat)}
        title={activeCat?.name ?? ''}
        description={activeCat ? `Collection rate: ${formatCurrency(activeCat.pricePerKg)} per kg` : ''}
        onClose={() => setActiveCat(null)}
      >
        {activeCat && (
          <div className="space-y-4">
            <CategoryArtwork
              artworkKey={activeCat.artworkKey}
              imageUrl={activeCat.imageUrl}
              alt={activeCat.name}
              className="h-44 w-full rounded-lg border border-border"
            />
            <p className="text-sm text-ink-muted leading-relaxed">{activeCat.description}</p>
            <div>
              <h3 className="text-xs font-semibold text-ink mb-2">Accepted items</h3>
              <ul className="space-y-1.5">
                {activeCat.examples.map((ex) => (
                  <li key={ex} className="text-sm text-ink-muted flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-pine shrink-0" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="pt-4 border-t border-border flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveCat(null)}
                className="px-4 py-2 text-sm border border-border rounded-lg text-ink hover:bg-surface-muted"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCat(null);
                  handleRequest();
                }}
                className="px-4 py-2 text-sm font-medium bg-pine text-white rounded-lg hover:bg-pine-hover"
              >
                Request Pickup
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-6 animate-fade-in">
      <h1 className="text-3xl font-display font-bold text-ink">Privacy Policy</h1>
      <p className="text-sm text-ink-muted leading-relaxed">
        CycleGrid collects only the information necessary to schedule pickups, calculate verified collection invoices, route operators, and maintain recycling records.
      </p>
      <div className="space-y-4 text-sm text-ink-muted leading-relaxed">
        <p><strong className="text-ink">Account details:</strong> Your name, email address, phone number, and optional pickup address are used solely for service coordination and role-based access control.</p>
        <p><strong className="text-ink">Collection records:</strong> Pickup weights, recycling facility assignments, and transaction identifiers are retained to support invoice accuracy and environmental reporting.</p>
        <p><strong className="text-ink">AI assistant conversations:</strong> Messages sent to the Recycling Guide are processed on the server to answer waste sorting questions and are not stored with your account records.</p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-6 animate-fade-in">
      <h1 className="text-3xl font-display font-bold text-ink">Terms and Conditions</h1>
      <div className="space-y-4 text-sm text-ink-muted leading-relaxed">
        <p><strong className="text-ink">Estimated vs. final fee:</strong> Prices shown during request submission are estimates based on customer-provided weights. Final invoices are calculated strictly from actual weights recorded by the assigned operator multiplied by the unit price locked at submission.</p>
        <p><strong className="text-ink">Cancellations:</strong> Customers may cancel requests only while their status is Requested, Approved, or Scheduled. Once collection has begun, requests cannot be cancelled directly.</p>
        <p><strong className="text-ink">Accepted materials:</strong> Hazardous, medical, or explosive items are not permitted in standard pickups. Operators reserve the right to note unaccepted contamination during sorting.</p>
      </div>
    </div>
  );
}

export function ErrorPage({
  code,
  title,
  message,
  actionLabel = 'Back to Home',
  actionTo = '/',
}: {
  code: string;
  title: string;
  message: string;
  actionLabel?: string;
  actionTo?: string;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-surface border border-border rounded-xl p-8 text-center">
        <ShieldAlert className="w-8 h-8 text-pine mx-auto mb-3" />
        <p className="text-sm font-bold text-pine mb-1">Error {code}</p>
        <h1 className="text-2xl font-display font-bold text-ink">{title}</h1>
        <p className="text-sm text-ink-muted mt-2 leading-relaxed">{message}</p>
        <div className="mt-6">
          <Link
            to={actionTo}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-pine rounded-lg hover:bg-pine-hover"
          >
            {actionLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
